export type SupportedLanguage = "python" | "javascript" | "java" | "cpp"

export type StarterCodeMap = {
  [key in SupportedLanguage]?: string
}

export type SampleProblem = {
    id: number
    title: string
    difficulty: "Easy" | "Medium" | "Hard"
    description: string
    examples: Example[]
    constraints: string[]
    starterCode: string
    starterCodes: StarterCodeMap
    category?: string
  }
  
  export type Example = {
    input: string
    output: string
    explanation: string
  }
  
  export type SampleProblemList = SampleProblem[]