import { Badge } from "@/components/ui/badge"
import { BookOpen, Lightbulb, AlertTriangle } from "lucide-react"

interface Example {
  input: string
  output: string
  explanation?: string
}

interface Problem {
  id: number
  title: string
  difficulty: string
  description: string
  examples: Example[]
  constraints: string[]
  starterCode: string
  category?: string
}

interface ProblemDescriptionProps {
  problem: Problem
}

export default function ProblemDescription({ problem }: ProblemDescriptionProps) {
  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "medium":
        return "bg-amber-50 text-amber-700 border-amber-200"
      case "hard":
        return "bg-red-50 text-red-700 border-red-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 pb-3 border-b border-border/60">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h2 className="text-base font-semibold text-foreground leading-tight">
            {problem.id}. {problem.title}
          </h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={`text-[11px] font-medium px-2 py-0.5 border ${getDifficultyStyle(problem.difficulty)}`}>
            {problem.difficulty}
          </Badge>
          {problem.category && (
            <Badge variant="outline" className="text-[11px] font-normal px-2 py-0.5 text-muted-foreground">
              {problem.category}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Description */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <BookOpen size={13} className="text-indigo-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</h3>
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{problem.description}</p>
        </div>

        {/* Examples */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Lightbulb size={13} className="text-amber-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Examples</h3>
          </div>
          <div className="space-y-2.5">
            {problem.examples.map((example, index) => (
              <div key={index} className="rounded-lg bg-muted/60 border border-border/50 p-3 space-y-1.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Example {index + 1}</span>
                </div>
                <div className="text-xs font-mono">
                  <span className="text-indigo-600 font-semibold">Input: </span>
                  <span className="text-foreground/70">{example.input}</span>
                </div>
                <div className="text-xs font-mono">
                  <span className="text-emerald-600 font-semibold">Output: </span>
                  <span className="text-foreground/70">{example.output}</span>
                </div>
                {example.explanation && (
                  <div className="text-xs text-muted-foreground mt-1 pt-1.5 border-t border-border/40">
                    <span className="font-medium">Explanation: </span>
                    {example.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Constraints */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle size={13} className="text-orange-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Constraints</h3>
          </div>
          <ul className="space-y-1">
            {problem.constraints.map((constraint, index) => (
              <li key={index} className="flex items-start gap-2 text-xs">
                <span className="text-indigo-400 mt-1 shrink-0">•</span>
                <code className="font-mono text-foreground/70 bg-muted/50 px-1 py-0.5 rounded">
                  {constraint}
                </code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

