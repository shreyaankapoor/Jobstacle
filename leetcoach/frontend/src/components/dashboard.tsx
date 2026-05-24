"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import ChatSidebar from "@/components/chat-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import ProblemDescription from "@/components/problem-description"
import CodeEditor from "@/components/code-editor"
import { SAMPLE_PROBLEMS } from "@/data/sampleProblems"
import { SupportedLanguage } from "@/types/problems"
import { TestResultList } from "@/types/testResults"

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
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* First column: Problem display */}
          <div className="w-full md:w-1/3 lg:w-1/4 xl:w-1/4 overflow-auto p-4 border-b md:border-b-0 md:border-r">
            <ProblemDescription problem={selectedProblem} />
          </div>

          {/* Second column: Code editor */}
          <div className="w-full md:w-1/3 lg:w-2/4 xl:w-2/4 overflow-auto p-4 border-b md:border-b-0 md:border-r">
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
          <div className="w-full md:w-1/3 lg:w-1/4 xl:w-1/4 overflow-auto">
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
