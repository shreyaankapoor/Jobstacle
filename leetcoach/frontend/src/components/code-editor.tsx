"use client"

import { useState, useRef, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Editor from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { foldGutter } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { Play, Pause, RotateCcw, Timer, Home, RotateCw, ChevronDown } from 'lucide-react';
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
        return "text-green-500"
      case "medium":
        return "text-yellow-500"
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
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <TabsList>
                <TabsTrigger value="code">Code</TabsTrigger>
                <TabsTrigger value="testcases">Test Cases</TabsTrigger>
              </TabsList>

              {/* Language selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1">
                    {LANGUAGE_LABELS[language]}
                    <ChevronDown size={14} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((lang) => (
                    <DropdownMenuItem
                      key={lang}
                      onClick={() => handleLanguageChange(lang)}
                      className={lang === language ? "bg-accent" : ""}
                    >
                      {LANGUAGE_LABELS[lang]}
                      {lang !== "python" && (
                        <span className="text-xs text-muted-foreground ml-2">(AI only)</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-center gap-2 overflow-hidden">
              {/* Problem selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="max-w-[200px] truncate">
                    <span className="truncate">{problems.find((p) => p.id === selectedProblemId)?.title}</span>
                    <ChevronDown size={14} className="ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 max-h-[400px] overflow-y-auto">
                  {problems.map((p) => (
                    <DropdownMenuItem
                      key={p.id}
                      onClick={() => onSelectProblem(p)}
                      className="flex justify-between"
                    >
                      <span className="truncate mr-2">
                        {p.id}. {p.title}
                      </span>
                      <span className={`text-xs flex-shrink-0 ${getDifficultyColor(p.difficulty)}`}>
                        {p.difficulty}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Timer */}
              <div className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-md px-3 py-2">
                <Timer size={16} />
                <span className="font-mono text-sm">{formatTime(time)}</span>
                <Button onClick={handleStartStop} variant="ghost" size="icon" className="h-6 w-6 p-0 hover:bg-indigo-700">
                  {isTimerRunning ? <Pause size={14} /> : <Play size={14} />}
                </Button>
                <Button onClick={handleReset} variant="ghost" size="icon" className="h-6 w-6 p-0 hover:bg-indigo-700">
                  <RotateCcw size={14} />
                </Button>
              </div>

              <Button className="bg-indigo-500 hover:bg-indigo-600 text-white" onClick={handleSubmit}>
                Next
              </Button>
            </div>
          </div>
        </Tabs>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col pt-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsContent value="code" className="flex-1 flex flex-col">
            <div className="flex-1 relative">
              <Editor
                value={code}
                onChange={setCode}
                extensions={[langExtension, foldGutter(), EditorView.lineWrapping]}
                theme="light"
                height="95%"
                className="h-full"
              />
            </div>
            <div className="flex justify-between mt-2">
              <div className="flex gap-2">
                <Button variant="outline" asChild className="flex items-center gap-2">
                  <Link href="/"><Home size={16} /> Home</Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCode(problem.starterCodes[language] || problem.starterCode)}
                  className="flex items-center gap-2"
                >
                  <RotateCw size={16} /> Reset
                </Button>
              </div>
              <Button
                className="bg-indigo-500 hover:bg-indigo-600 text-white"
                onClick={handleRunCode}
                disabled={isEvaluating}
              >
                {isEvaluating ? "Running..." : "Run Code"}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="testcases" className="space-y-4">
            {output && (
              <div className="mb-4 p-3 bg-muted rounded-md font-mono text-xs whitespace-pre-wrap">{output}</div>
            )}
            {testResults.length > 0 ? (
              <TestCaseResults testCases={testResults} />
            ) : (
              <div className="rounded-md border p-4">
                <h3 className="font-medium text-sm mb-2">Example Test Cases</h3>
                {problem.examples.map((example, index) => (
                  <div key={index} className="text-xs font-mono mb-2">
                    <span className="font-semibold">Test {index + 1}:</span> {example.input}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
