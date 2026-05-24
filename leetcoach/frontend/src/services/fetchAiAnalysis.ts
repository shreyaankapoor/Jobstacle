// service/aiAnalysisService.ts

export interface ChatHistoryMessage {
  role: "user" | "assistant"
  content: string
}

interface AiAnalysisRequest {
  code: string
  language: string
  problemDescription: string
  userInput: string
  harshness: string
  chatHistory?: ChatHistoryMessage[]
}

interface AiAnalysisResponse {
  feedback: string
}

// This function handles the POST to /api/analyse:
export async function getAiAnalysis({
  code,
  language,
  problemDescription,
  userInput,
  harshness = "average",
  chatHistory = [],
}: AiAnalysisRequest): Promise<AiAnalysisResponse> {
  const response = await fetch('/api/analyse', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      code,
      language,
      problemDescription,
      userInput,
      harshness,
      chatHistory,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    let parsedDetails = errorText

    try {
      const parsedJson = JSON.parse(errorText)
      parsedDetails = JSON.stringify(parsedJson)
    } catch {
      parsedDetails = errorText
    }

    console.error(
      `AI analysis failed response: status=${response.status} statusText=${response.statusText} body=${parsedDetails || '<empty>'}`,
    )

    throw new Error(
      `AI Analysis request failed with status ${response.status} (${response.statusText})${parsedDetails ? `: ${parsedDetails}` : ''}`,
    )
  }

  return response.json()
}
