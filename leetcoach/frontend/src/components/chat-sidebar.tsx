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

// ── Audio controller: manages TTS playback with stop/cancel ──
class AudioController {
  private currentAudio: HTMLAudioElement | null = null
  private currentUrl: string | null = null
  private abortController: AbortController | null = null
  private _isSpeaking = false
  private onStateChange: (() => void) | null = null

  get isSpeaking() { return this._isSpeaking }

  setOnStateChange(cb: () => void) {
    this.onStateChange = cb
  }

  private notifyStateChange() {
    this.onStateChange?.()
  }

  stop() {
    // Abort any in-flight TTS fetch
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
    // Stop and clean up current audio
    if (this.currentAudio) {
      this.currentAudio.pause()
      this.currentAudio.currentTime = 0
      this.currentAudio.onended = null
      this.currentAudio.onerror = null
      this.currentAudio = null
    }
    if (this.currentUrl) {
      URL.revokeObjectURL(this.currentUrl)
      this.currentUrl = null
    }
    this._isSpeaking = false
    this.notifyStateChange()
  }

  async play(feedback: string): Promise<void> {
    // Stop any currently playing audio first
    this.stop()

    const abortController = new AbortController()
    this.abortController = abortController

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
        signal: abortController.signal,
      })

      // Check if we were aborted during fetch
      if (abortController.signal.aborted) return

      if (!res.ok || !res.body) {
        console.error('Failed to fetch audio:', res.status)
        return
      }

      const reader = res.body.getReader()
      const chunks: BlobPart[] = []
      while (true) {
        if (abortController.signal.aborted) return
        const { done, value } = await reader.read()
        if (done) break
        if (value) chunks.push(new Uint8Array(value) as unknown as BlobPart)
      }

      if (abortController.signal.aborted) return

      const blob = new Blob(chunks, { type: 'audio/wav' })
      const audioUrl = URL.createObjectURL(blob)
      const audio = new Audio(audioUrl)

      this.currentAudio = audio
      this.currentUrl = audioUrl
      this._isSpeaking = true
      this.notifyStateChange()

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl)
        this.currentAudio = null
        this.currentUrl = null
        this._isSpeaking = false
        this.notifyStateChange()
      }

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl)
        this.currentAudio = null
        this.currentUrl = null
        this._isSpeaking = false
        this.notifyStateChange()
      }

      await audio.play()
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        // Intentionally cancelled — not an error
        return
      }
      console.error("TTS fetch/playback error:", error)
      this._isSpeaking = false
      this.notifyStateChange()
    }
  }
}

// Singleton so audio state persists across renders
const audioController = new AudioController()

import { useState, useEffect, useCallback, useRef, MutableRefObject } from "react"
import { Mic, MicOff, Bot, User, Send, Loader2, Volume2, VolumeX } from "lucide-react"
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
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [harshness, setHarshness] = useState<"gentle" | "average" | "harsh">("average")
  const chatHistoryRef = useRef<ChatHistoryMessage[]>([])
  const codeRef = useRef(code)
  const languageRef = useRef(language)

  // Keep refs in sync
  useEffect(() => { codeRef.current = code }, [code])
  useEffect(() => { languageRef.current = language }, [language])

  // Subscribe to audio state changes
  useEffect(() => {
    audioController.setOnStateChange(() => {
      setIsSpeaking(audioController.isSpeaking)
    })
    return () => audioController.setOnStateChange(() => {})
  }, [])

  // Stop audio on unmount
  useEffect(() => {
    return () => { audioController.stop() }
  }, [])

  const stopSpeaking = useCallback(() => {
    audioController.stop()
  }, [])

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

    // Stop any currently playing audio before sending a new message
    audioController.stop()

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
        addBotMessage(data.feedback, isAutoAnalyze ? "auto-analyze" : "chat")
        // Play audio in background — don't await it so the UI stays responsive
        audioController.play(data.feedback)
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
    <Sidebar side="right" className="w-full h-full border-l-0 flex flex-col bg-background" collapsible="none">
      <SidebarHeader className="px-4 py-3 border-b border-border/60 flex-shrink-0 bg-muted/20">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <IconBrandCodesandbox size={14} className="text-white" />
            </div>
            <span>AI Coach</span>
          </h2>
        </div>
        {/* Harshness selector */}
        <div className="flex items-center gap-1.5 mt-2.5">
          <span className="text-[11px] text-muted-foreground mr-0.5 font-medium">Tone:</span>
          {(["gentle", "average", "harsh"] as const).map((level) => (
            <button
              key={level}
              onClick={() => setHarshness(level)}
              className={`text-[11px] px-2.5 py-1 rounded-md border transition-all duration-200 capitalize font-medium ${
                harshness === level
                  ? level === "gentle"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm"
                    : level === "average"
                    ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                    : "bg-red-50 border-red-200 text-red-700 shadow-sm"
                  : "border-border/60 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-3 flex-1 overflow-y-auto min-h-0">
        <div className="flex flex-col gap-3">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[90%] rounded-xl px-3.5 py-2.5 ${
                  message.sender === "user"
                    ? message.type === "auto-analyze"
                      ? "bg-amber-50 border border-amber-200 text-foreground"
                      : "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-sm"
                    : message.type === "auto-analyze"
                    ? "bg-amber-50/50 border border-amber-200/60"
                    : "bg-muted/60 border border-border/40"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {message.sender === "bot" ? (
                    <div className="w-4 h-4 rounded-sm bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <Bot size={10} className="text-white" />
                    </div>
                  ) : (
                    <User size={12} className={message.sender === "user" && message.type !== "auto-analyze" ? "text-white/80" : "text-muted-foreground"} />
                  )}
                  <span className={`text-[10px] font-semibold ${
                    message.sender === "user" && message.type !== "auto-analyze" ? "text-white/80" : "text-muted-foreground"
                  }`}>
                    {message.sender === "user"
                      ? message.type === "auto-analyze" ? "Auto-Analysis" : "You"
                      : "Coach"
                    }
                  </span>
                  <span className={`text-[10px] ${
                    message.sender === "user" && message.type !== "auto-analyze" ? "text-white/50" : "text-muted-foreground/50"
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <MessageContent content={message.content} />
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted/60 border border-border/40 rounded-xl px-4 py-3 flex items-center gap-2.5">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
                </div>
                <span className="text-xs text-muted-foreground">Analyzing...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </SidebarContent>

      <SidebarFooter className="px-3 py-3 border-t border-border/60 flex-shrink-0 bg-muted/10">
        <div className="flex flex-col gap-2.5">
          {/* Stop speaking banner */}
          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium hover:bg-indigo-100 transition-colors"
            >
              <Volume2 size={14} className="animate-pulse" />
              <span>Speaking... click to stop</span>
              <VolumeX size={14} />
            </button>
          )}

          {isRecording && (
            <div className="flex flex-col gap-2">
              <div className="w-full h-28 rounded-xl overflow-hidden border border-red-200 bg-red-50/30">
                <AudioVisualizer />
              </div>
              {currentTranscript && (
                <div className="bg-muted/40 border border-dashed border-border rounded-lg p-2.5">
                  <p className="text-[10px] text-muted-foreground mb-0.5 font-semibold uppercase tracking-wider">Transcribing...</p>
                  <p className="text-xs italic text-foreground/70">{currentTranscript}</p>
                </div>
              )}
              {!currentTranscript && (
                <p className="text-[11px] text-muted-foreground text-center">
                  Speak now... click mic to finish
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
                placeholder={isRecording ? "Recording..." : "Ask about your code..."}
                disabled={isRecording || isLoading}
                rows={1}
                className="w-full resize-none rounded-xl border border-border/60 bg-muted/30 px-3.5 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 min-h-[38px] max-h-[100px] transition-all"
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
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white flex-shrink-0 shadow-sm"
              >
                <Send size={15} />
              </Button>
            )}

            <Button
              type="button"
              onClick={toggleRecording}
              size="icon"
              disabled={isLoading}
              className={`w-9 h-9 rounded-xl flex-shrink-0 transition-all ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 pulse-recording'
                  : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700'
              } text-white shadow-sm`}
            >
              {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
              <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
            </Button>
          </form>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
