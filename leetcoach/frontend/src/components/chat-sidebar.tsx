"use client"

import type React from "react"
import { IconBrandCodesandbox } from '@tabler/icons-react'
import { SupportedLanguage } from "@/types/problems"
import { TestResultList } from "@/types/testResults"

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}

const playAudio = async (feedback: string) => {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedback: feedback }),
    });

    if (!res.ok || !res.body) {
      console.error('Failed to fetch audio:', res.status);
      return;
    }

    const reader = res.body.getReader();
    const chunks: BlobPart[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(new Uint8Array(value) as unknown as BlobPart);
    }

    const blob = new Blob(chunks, { type: 'audio/wav' });
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.play();
    audio.onended = () => URL.revokeObjectURL(audioUrl);
  } catch (error) {
    console.error("TTS fetch/playback error:", error);
  }
};

import { useState, useEffect, useCallback, useRef, MutableRefObject } from "react"
import { Mic, MicOff, Bot, User, Send, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sidebar, SidebarContent, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar"
import { AudioVisualizer } from "./AudioVisualizer"
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition"
import { getAiAnalysis } from "@/services/fetchAiAnalysis"
import type { ChatHistoryMessage } from "@/services/fetchAiAnalysis"

type Message = {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  type?: "feedback" | "chat" | "auto-analyze"
}

interface ChatSidebarProps {
  code: string
  language: SupportedLanguage
  selectedProblem: {
    id: number
    title: string
    difficulty: string
    description: string
    examples: {
      input: string
      output: string
      explanation?: string
    }[]
    constraints: string[]
    starterCode: string
  }
  autoAnalyzeRef?: MutableRefObject<((results: TestResultList, allPassed: boolean) => void) | undefined>
}

// ── Render message content with code diff highlighting ──
function MessageContent({ content }: { content: string }) {
  // Split by code blocks (```...```)
  const parts = content.split(/(```[\s\S]*?```)/g)

  return (
    <div className="text-sm whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Extract language and code
          const firstNewline = part.indexOf("\n")
          const langLine = part.slice(3, firstNewline > 0 ? firstNewline : undefined).trim()
          const codeContent = firstNewline > 0
            ? part.slice(firstNewline + 1, part.length - 3).trim()
            : part.slice(3, part.length - 3).trim()

          return (
            <div key={i} className="my-2 rounded-md overflow-hidden border border-border">
              {langLine && (
                <div className="bg-muted/80 px-3 py-1 text-xs font-mono text-muted-foreground border-b border-border">
                  {langLine}
                </div>
              )}
              <pre className="bg-muted p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                {renderDiffLines(codeContent)}
              </pre>
            </div>
          )
        }
        // Regular text — highlight inline code
        return <span key={i}>{renderInlineCode(part)}</span>
      })}
    </div>
  )
}

// Render diff-style lines: lines starting with + are green, - are red
function renderDiffLines(code: string) {
  const lines = code.split("\n")
  return lines.map((line, i) => {
    if (line.startsWith("+")) {
      return (
        <div key={i} className="bg-green-500/15 text-green-400 px-1 -mx-1">
          {line}
        </div>
      )
    }
    if (line.startsWith("-")) {
      return (
        <div key={i} className="bg-red-500/15 text-red-400 px-1 -mx-1 line-through opacity-70">
          {line}
        </div>
      )
    }
    return <div key={i}>{line}</div>
  })
}

// Highlight `inline code` in text
function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="bg-muted px-1 py-0.5 rounded text-xs font-mono">
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

export default function ChatSidebar({ code, selectedProblem, language, autoAnalyzeRef }: ChatSidebarProps) {
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [harshness, setHarshness] = useState<"gentle" | "average" | "harsh">("average")
  const chatHistoryRef = useRef<ChatHistoryMessage[]>([])
  const codeRef = useRef(code)
  const languageRef = useRef(language)

  // Keep refs in sync
  useEffect(() => { codeRef.current = code }, [code])
  useEffect(() => { languageRef.current = language }, [language])

  const addBotMessage = useCallback((text: string, type: "chat" | "feedback" | "auto-analyze" = "chat") => {
    const msg: Message = {
      id: (Date.now() + 1).toString(),
      content: text,
      sender: "bot",
      timestamp: new Date(),
      type,
    }
    setMessages(prev => [...prev, msg])
    chatHistoryRef.current = [...chatHistoryRef.current, { role: "assistant", content: text }]
  }, [])

  const sendToAI = useCallback(async (userText: string, isAutoAnalyze = false) => {
    if (!userText.trim()) return

    if (!isAutoAnalyze) {
      const userMessage: Message = {
        id: Date.now().toString(),
        content: userText,
        sender: "user",
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, userMessage])
      chatHistoryRef.current = [...chatHistoryRef.current, { role: "user", content: userText }]
    } else {
      const systemMsg: Message = {
        id: Date.now().toString(),
        content: userText,
        sender: "user",
        timestamp: new Date(),
        type: "auto-analyze",
      }
      setMessages(prev => [...prev, systemMsg])
      chatHistoryRef.current = [...chatHistoryRef.current, { role: "user", content: userText }]
    }

    setInputValue("")
    setIsLoading(true)

    try {
      const data = await getAiAnalysis({
        code: codeRef.current,
        language: languageRef.current,
        problemDescription: selectedProblem.description,
        userInput: userText,
        harshness,
        chatHistory: chatHistoryRef.current.slice(-8),
      })

      if (data.feedback) {
        await playAudio(data.feedback)
        addBotMessage(data.feedback, isAutoAnalyze ? "auto-analyze" : "chat")
      }
    } catch (error) {
      console.error("Error getting AI response:", error)
      addBotMessage("I'm sorry, but I couldn't reach the AI service. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }, [selectedProblem, harshness, addBotMessage])

  // ── Auto-analyze on run ──
  useEffect(() => {
    if (!autoAnalyzeRef) return

    autoAnalyzeRef.current = (results: TestResultList, allPassed: boolean) => {
      if (allPassed) {
        // All tests passed — send congratulations
        sendToAI(
          `[Auto-analysis] All ${results.length} test cases passed! Please congratulate me and suggest any optimizations for my code. If there's code to show, use diff format with + and - prefixes.`,
          true
        )
      } else {
        // Some tests failed — ask for help
        const failedTests = results.filter(r => !r.success)
        const summary = failedTests.map(t =>
          `Test ${t.testNumber + 1}: input=${t.input}, expected=${t.expectedOutput}, got=${t.userOutput}`
        ).join("\n")

        sendToAI(
          `[Auto-analysis] ${failedTests.length}/${results.length} test cases failed:\n${summary}\n\nPlease analyze why my code fails these cases and suggest fixes. Use diff format (+ for additions, - for removals) when showing code changes.`,
          true
        )
      }
    }
  }, [autoAnalyzeRef, sendToAI])

  // Listen for AI feedback event
  useEffect(() => {
    const handleAIAnalysis = (event: CustomEvent<{ feedback: string }>) => {
      addBotMessage(event.detail.feedback, "feedback")
    }
    window.addEventListener('aiAnalysis', handleAIAnalysis as EventListener)
    return () => window.removeEventListener('aiAnalysis', handleAIAnalysis as EventListener)
  }, [addBotMessage])

  // Speech recognition
  const handleSpeechResult = useCallback((transcript: string) => {
    sendToAI(transcript)
  }, [sendToAI])

  const { isRecording, toggleRecording, currentTranscript } = useSpeechRecognition(handleSpeechResult)

  // Messages
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hi! I'm your coding assistant. Ask me anything about your problem, or click the mic to talk.\n\nTip: When you run your code, I'll automatically analyze the results!",
      sender: "bot",
      timestamp: new Date(),
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  useEffect(() => { scrollToBottom() }, [messages, currentTranscript])

  // Text input
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim() && !isLoading) {
      sendToAI(inputValue)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleTextSubmit(e)
    }
  }

  return (
    <Sidebar side="right" className="w-full h-screen border-l flex flex-col" collapsible="none">
      <SidebarHeader className="p-3 border-b flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <IconBrandCodesandbox size={18} />
            <span>Code Assistant</span>
          </h2>
        </div>
        {/* Harshness selector */}
        <div className="flex items-center gap-1 mt-2">
          <span className="text-xs text-muted-foreground mr-1">Style:</span>
          {(["gentle", "average", "harsh"] as const).map((level) => (
            <button
              key={level}
              onClick={() => setHarshness(level)}
              className={`text-xs px-2 py-0.5 rounded-full border transition-colors capitalize ${
                harshness === level
                  ? level === "gentle"
                    ? "bg-green-500/20 border-green-500/50 text-green-400"
                    : level === "average"
                    ? "bg-blue-500/20 border-blue-500/50 text-blue-400"
                    : "bg-red-500/20 border-red-500/50 text-red-400"
                  : "border-border text-muted-foreground hover:border-foreground/30"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </SidebarHeader>

      <SidebarContent className="p-3 flex-1 overflow-y-auto min-h-0">
        <div className="flex flex-col gap-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-lg p-3 ${
                  message.sender === "user"
                    ? message.type === "auto-analyze"
                      ? "bg-amber-500/20 border border-amber-500/30 text-foreground"
                      : "bg-primary text-primary-foreground"
                    : message.type === "auto-analyze"
                    ? "bg-amber-500/10 border border-amber-500/20"
                    : "bg-muted"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {message.sender === "bot" ? <Bot size={14} /> : <User size={14} />}
                  <span className="text-xs font-medium">
                    {message.sender === "user"
                      ? message.type === "auto-analyze" ? "Auto-Analysis" : "You"
                      : "Assistant"
                    }
                  </span>
                  <span className="text-xs opacity-50">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <MessageContent content={message.content} />
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
                <Loader2 size={14} className="animate-spin" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </SidebarContent>

      <SidebarFooter className="p-3 border-t flex-shrink-0">
        <div className="flex flex-col gap-3">
          {isRecording && (
            <div className="flex flex-col gap-2">
              <div className="w-full h-32">
                <AudioVisualizer />
              </div>
              {currentTranscript && (
                <div className="bg-muted/50 border border-dashed border-muted-foreground/30 rounded-md p-2">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">Listening...</p>
                  <p className="text-sm italic">{currentTranscript}</p>
                </div>
              )}
              {!currentTranscript && (
                <p className="text-xs text-muted-foreground text-center">
                  Speak now... click mic again when done
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleTextSubmit} className="flex items-end gap-2">
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isRecording ? "Recording..." : "Type a message..."}
                disabled={isRecording || isLoading}
                rows={1}
                className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[38px] max-h-[100px]"
                style={{ height: 'auto', overflow: 'hidden' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement
                  target.style.height = 'auto'
                  target.style.height = Math.min(target.scrollHeight, 100) + 'px'
                }}
              />
            </div>

            {inputValue.trim() && !isRecording && (
              <Button
                type="submit"
                size="icon"
                disabled={isLoading}
                className="w-9 h-9 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground flex-shrink-0"
              >
                <Send size={16} />
              </Button>
            )}

            <Button
              type="button"
              onClick={toggleRecording}
              size="icon"
              disabled={isLoading}
              variant={isRecording ? "destructive" : "default"}
              className={`w-10 h-10 rounded-full flex-shrink-0 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-indigo-500 hover:bg-indigo-600'
              } text-white`}
            >
              {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
              <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
            </Button>
          </form>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
