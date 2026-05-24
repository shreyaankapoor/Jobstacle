"use client"

import { TestResultList } from "@/types/testResults"
import { CheckCircle2, XCircle, Clock, Trophy, AlertCircle } from "lucide-react"


interface TestCaseResultsProps {
  testCases: TestResultList
}

export function TestCaseResults({ testCases }: TestCaseResultsProps) {
  const passed = testCases.filter(t => t.success).length
  const total = testCases.length
  const allPassed = passed === total

  return (
    <div className="space-y-4">
      {/* Summary banner */}
      <div className={`rounded-xl px-4 py-3 flex items-center justify-between ${
        allPassed 
          ? 'bg-emerald-50 border border-emerald-200' 
          : 'bg-red-50 border border-red-200'
      }`}>
        <div className="flex items-center gap-2.5">
          {allPassed ? (
            <Trophy size={18} className="text-emerald-600" />
          ) : (
            <AlertCircle size={18} className="text-red-600" />
          )}
          <div>
            <p className={`text-sm font-semibold ${allPassed ? 'text-emerald-800' : 'text-red-800'}`}>
              {allPassed ? 'All Tests Passed!' : `${total - passed} Test${total - passed > 1 ? 's' : ''} Failed`}
            </p>
            <p className={`text-xs ${allPassed ? 'text-emerald-600' : 'text-red-600'}`}>
              {passed}/{total} passed
            </p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="w-24 h-2 bg-white/60 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${allPassed ? 'bg-emerald-500' : 'bg-red-400'}`}
            style={{ width: `${(passed / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Test case cards */}
      <div className="space-y-2">
        {testCases.map((test) => (
          <div
            key={test.testNumber}
            className={`rounded-xl border p-3.5 transition-all hover:shadow-sm ${
              test.success 
                ? 'border-emerald-200/60 bg-emerald-50/30' 
                : 'border-red-200/60 bg-red-50/30'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                {test.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-xs font-semibold text-foreground">Test Case {test.testNumber}</span>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                  test.success 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {test.success ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock size={11} />
                {(parseFloat(test.executionTime) * 1000).toFixed(2)} ms
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-background rounded-lg p-2 border border-border/40">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1">Input</span>
                <code className="text-[11px] font-mono text-foreground/80 break-all">{test.input}</code>
              </div>
              <div className="bg-background rounded-lg p-2 border border-border/40">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 block mb-1">Expected</span>
                <code className="text-[11px] font-mono text-foreground/80 break-all">{test.expectedOutput}</code>
              </div>
              <div className={`rounded-lg p-2 border ${
                test.success 
                  ? 'bg-background border-border/40' 
                  : 'bg-red-50/50 border-red-200/50'
              }`}>
                <span className={`text-[10px] font-semibold uppercase tracking-wider block mb-1 ${
                  test.success ? 'text-muted-foreground' : 'text-red-600'
                }`}>Output</span>
                <code className={`text-[11px] font-mono break-all ${
                  test.success ? 'text-foreground/80' : 'text-red-700'
                }`}>{test.userOutput}</code>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}