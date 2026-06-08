"use client"

import { useState, useRef, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Editor from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { foldGutter } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { Play, Pause, RotateCcw, Timer, Home, RotateCw, ChevronDown, Code2, FlaskConical, Loader2, ChevronRight } from 'lucide-react';
import { evaluateUserCode } from "@/services/evaluateCode"
import { TestCaseResults } from "./test-case-results"
import { TestResultList } from "@/types/testResults"
import { SupportedLanguage } from "@/types/problems"
import Link from "next/link"

interface Problem {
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
  starterCodes: { [key in SupportedLanguage]?: string }
  category?: string
}

interface CodeEditorProps {
  problem: Problem
  problems: Problem[]
  onSelectProblem: (problem: Problem) => void
  selectedProblemId: number
  code: string
  setCode: (code: string) => void
  language: SupportedLanguage
  setLanguage: (lang: SupportedLanguage) => void
  onTestResults?: (results: TestResultList, allPassed: boolean) => void
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java",
  cpp: "C++",
}

const LANGUAGE_ICONS: Record<SupportedLanguage, string> = {
  python: "🐍",
  javascript: "⚡",
  java: "☕",
  cpp: "⚙️",
}

const LANGUAGE_EXTENSIONS = {
  python: () => python(),
  javascript: () => javascript(),
  java: () => java(),
  cpp: () => cpp(),
}

export default function CodeEditor({
  problem,
  problems,
  onSelectProblem,
  selectedProblemId,
  code,
  setCode,
  language,
  setLanguage,
  onTestResults,
}: CodeEditorProps) {
  const [output, setOutput] = useState("")
  const [activeTab, setActiveTab] = useState("code")
  const [testResults, setTestResults] = useState<TestResultList>([])
  const [time, setTime] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "text-emerald-500"
      case "medium":
        return "text-amber-500"
      case "hard":
        return "text-red-500"
      default:
        return "text-gray-500"
    }
  }

  // Sync scroll
  useEffect(() => {
    const textarea = textareaRef.current
    const highlight = highlightRef.current
    if (!textarea || !highlight) return
    const handleScroll = () => {
      if (highlight) {
        highlight.scrollTop = textarea.scrollTop
        highlight.scrollLeft = textarea.scrollLeft
      }
    }
    textarea.addEventListener("scroll", handleScroll)
    return () => textarea.removeEventListener("scroll", handleScroll)
  }, [])

  const handleRunCode = async () => {
    if (language !== "python") {
      setOutput(`Code execution is currently only supported for Python. Showing your ${LANGUAGE_LABELS[language]} code for AI review only.`)
      setActiveTab("testcases")
      return
    }

    setIsEvaluating(true)
    try {
      const response = await evaluateUserCode(problem.id, code)
      setTestResults(response)
      setActiveTab("testcases")

      const allPassed = response.length > 0 && response.every(r => r.success)
      onTestResults?.(response, allPassed)
    } catch (err) {
      setOutput("An error occurred during code evaluation: " + err)
      setActiveTab("testcases")
    } finally {
      setIsEvaluating(false)
    }
  }

  // Timer
  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = setInterval(() => {
        setTime((t) => t + 10)
      }, 10)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isTimerRunning])

  const handleStartStop = () => setIsTimerRunning(!isTimerRunning)
  const handleReset = () => { setIsTimerRunning(false); setTime(0) }

  const handleSubmit = () => {
    const currentIndex = problems.findIndex(p => p.id === selectedProblemId)
    const nextIndex = (currentIndex + 1) % problems.length
    onSelectProblem(problems[nextIndex])
  }

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setLanguage(lang)
    const starterCode = problem.starterCodes[lang] || problem.starterCode
    setCode(starterCode)
  }

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    const centiseconds = Math.floor((ms % 1000) / 10)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`
  }

  const langExtension = LANGUAGE_EXTENSIONS[language]()

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex-shrink-0 px-3 py-2 border-b border-border/60 bg-muted/30">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Tab switcher */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="h-8 bg-muted/60">
                <TabsTrigger value="code" className="text-xs h-6 px-3 gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Code2 size={12} />
                  Code
                </TabsTrigger>
                <TabsTrigger value="testcases" className="text-xs h-6 px-3 gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <FlaskConical size={12} />
                  Tests
                  {testResults.length > 0 && (
                    <span className={`ml-1 text-[10px] font-bold px-1.5 rounded-full ${
                      testResults.every(r => r.success) 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {testResults.filter(r => r.success).length}/{testResults.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Language selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 border-border/60 bg-background hover:bg-accent">
                  <span>{LANGUAGE_ICONS[language]}</span>
                  {LANGUAGE_LABELS[language]}
                  <ChevronDown size={12} className="opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-[160px]">
                {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((lang) => (
                  <DropdownMenuItem
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`gap-2 ${lang === language ? "bg-accent font-medium" : ""}`}
                  >
                    <span>{LANGUAGE_ICONS[lang]}</span>
                    {LANGUAGE_LABELS[lang]}
                    {lang !== "python" && (
                      <span className="text-[10px] text-muted-foreground ml-auto bg-muted px-1.5 py-0.5 rounded">AI only</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2">
            {/* Problem selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 text-xs max-w-[180px] border-border/60 bg-background hover:bg-accent">
                  <span className="truncate">{problems.find((p) => p.id === selectedProblemId)?.title}</span>
                  <ChevronDown size={12} className="ml-1 opacity-50 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 max-h-[400px] overflow-y-auto">
                {problems.map((p) => (
                  <DropdownMenuItem
                    key={p.id}
                    onClick={() => onSelectProblem(p)}
                    className={`flex justify-between ${p.id === selectedProblemId ? "bg-accent" : ""}`}
                  >
                    <span className="truncate mr-2 text-xs">
                      {p.id}. {p.title}
                    </span>
                    <span className={`text-[10px] font-medium flex-shrink-0 ${getDifficultyColor(p.difficulty)}`}>
                      {p.difficulty}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Timer */}
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg px-2.5 py-1 shadow-sm">
              <Timer size={13} />
              <span className="font-mono text-xs font-medium tabular-nums">{formatTime(time)}</span>
              <button onClick={handleStartStop} className="p-0.5 hover:bg-white/20 rounded transition-colors">
                {isTimerRunning ? <Pause size={12} /> : <Play size={12} />}
              </button>
              <button onClick={handleReset} className="p-0.5 hover:bg-white/20 rounded transition-colors">
                <RotateCcw size={12} />
              </button>
            </div>

            <Button size="sm" className="h-7 text-xs bg-indigo-500 hover:bg-indigo-600 text-white gap-1 shadow-sm" onClick={handleSubmit}>
              Next <ChevronRight size={12} />
            </Button>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 flex flex-col min-h-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <TabsContent value="code" className="flex-1 flex flex-col m-0 data-[state=inactive]:hidden">
            <div className="flex-1 relative min-h-0">
              <Editor
                value={code}
                onChange={setCode}
                extensions={[langExtension, foldGutter(), EditorView.lineWrapping]}
                theme="light"
                height="100%"
                className="h-full [&_.cm-editor]:h-full [&_.cm-editor]:rounded-none [&_.cm-scroller]:!overflow-auto"
              />
            </div>
            {/* Bottom action bar */}
            <div className="flex-shrink-0 flex items-center justify-between px-3 py-2 border-t border-border/60 bg-muted/20">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                  <Link href="/"><Home size={13} /> Home</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCode(problem.starterCodes[language] || problem.starterCode)}
                  className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <RotateCw size={13} /> Reset
                </Button>
              </div>
              <Button
                size="sm"
                className="h-8 px-4 text-xs font-medium bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm gap-1.5"
                onClick={handleRunCode}
                disabled={isEvaluating}
              >
                {isEvaluating ? (
                  <><Loader2 size={13} className="animate-spin" /> Running...</>
                ) : (
                  <><Play size={13} /> Run Code</>
                )}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="testcases" className="flex-1 overflow-y-auto p-4 m-0 data-[state=inactive]:hidden">
            {output && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-mono whitespace-pre-wrap">{output}</div>
            )}
            {testResults.length > 0 ? (
              <TestCaseResults testCases={testResults} />
            ) : (
              <div className="rounded-lg border border-border/60 p-4 bg-muted/30">
                <h3 className="font-medium text-sm mb-3 text-foreground/80">Example Test Cases</h3>
                <div className="space-y-2">
                  {problem.examples.map((example, index) => (
                    <div key={index} className="text-xs font-mono bg-background p-2.5 rounded-md border border-border/40">
                      <span className="font-semibold text-indigo-600">Test {index + 1}:</span>{" "}
                      <span className="text-foreground/70">{example.input}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
