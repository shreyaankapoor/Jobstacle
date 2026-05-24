"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import ChatSidebar from "@/components/chat-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import ProblemDescription from "@/components/problem-description"
import CodeEditor from "@/components/code-editor"
import { SAMPLE_PROBLEMS } from "@/data/sampleProblems"
import { SupportedLanguage } from "@/types/problems"
import { TestResultList } from "@/types/testResults"
import Link from "next/link"
import { IconBrandCodesandbox } from "@tabler/icons-react"
import { Sparkles } from "lucide-react"

export default function Dashboard() {
  const [selectedProblem, setSelectedProblem] = useState(SAMPLE_PROBLEMS[0])
  const [language, setLanguage] = useState<SupportedLanguage>("python")
  const [code, setCode] = useState(selectedProblem.starterCodes[language] || selectedProblem.starterCode)

  // Ref for triggering auto-analyze in chat sidebar
  const autoAnalyzeRef = useRef<(results: TestResultList, allPassed: boolean) => void>(undefined)

  // Update code when problem changes
  useEffect(() => {
    setCode(selectedProblem.starterCodes[language] || selectedProblem.starterCode)
  }, [selectedProblem, language])

  // Callback for test results from code editor → triggers auto-analyze
  const handleTestResults = useCallback((results: TestResultList, allPassed: boolean) => {
    autoAnalyzeRef.current?.(results, allPassed)
  }, [])

  return (
    <SidebarProvider>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        {/* Top navigation bar */}
        <header className="h-12 flex-shrink-0 border-b border-border/60 bg-background/80 backdrop-blur-md flex items-center justify-between px-4 z-50">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <IconBrandCodesandbox className="h-4 w-4 text-white" stroke={2} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-foreground">LeetCoach</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-accent/60 px-2.5 py-1 rounded-full">
              <Sparkles size={12} className="text-indigo-500" />
              <span>AI-powered coaching</span>
            </div>
          </div>
        </header>

        {/* Main 3-column layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* First column: Problem description */}
          <div className="w-[320px] min-w-[280px] max-w-[420px] flex-shrink-0 border-r border-border/60 overflow-y-auto bg-background">
            <ProblemDescription problem={selectedProblem} />
          </div>

          {/* Second column: Code editor (takes remaining space) */}
          <div className="flex-1 min-w-0 overflow-hidden flex flex-col border-r border-border/60">
            <CodeEditor
              problem={selectedProblem}
              problems={SAMPLE_PROBLEMS}
              onSelectProblem={(problem) => setSelectedProblem(problem as typeof selectedProblem)}
              selectedProblemId={selectedProblem.id}
              code={code}
              setCode={setCode}
              language={language}
              setLanguage={setLanguage}
              onTestResults={handleTestResults}
            />
          </div>

          {/* Third column: Chat sidebar */}
          <div className="w-[340px] min-w-[300px] max-w-[420px] flex-shrink-0 overflow-hidden">
            <ChatSidebar
              code={code}
              selectedProblem={selectedProblem}
              language={language}
              autoAnalyzeRef={autoAnalyzeRef}
            />
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}
