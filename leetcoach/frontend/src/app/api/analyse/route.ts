import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: Request) {
  // Instantiate inside the handler so env var changes (e.g. new key) are always picked up
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')
  try {
    const { code, language, problemDescription, userInput, harshness, chatHistory } = await req.json()

    if (!code && !userInput) {
      return NextResponse.json(
        { error: 'Either code or userInput must be provided' },
        { status: 400 },
      )
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured. Please add it to .env.local' },
        { status: 500 },
      )
    }

    const harshLevel = harshness || 'average'
    const history = chatHistory || []

    // Build conversation context from history
    let conversationContext = ''
    if (history.length > 0) {
      conversationContext = '\n\nPrevious conversation:\n' +
        history.slice(-6).map((msg: { role: string; content: string }) => 
          `${msg.role === 'user' ? 'Student' : 'Coach'}: ${msg.content}`
        ).join('\n')
    }

    const prompt = `You are an expert coding coach helping a student with LeetCode problems. 
Your feedback style should be ${harshLevel} in harshness.
- If harshness is "gentle": Be very encouraging, focus on what the student did well, and give subtle hints for improvement.
- If harshness is "average": Balance positive feedback with constructive criticism. Point out issues clearly but kindly.
- If harshness is "harsh": Be direct and blunt. Focus on mistakes and areas for improvement. Don't sugarcoat.

Provide concise, helpful feedback. Keep responses under 150 words. Focus on:
1. Code correctness and logic errors
2. Time/space complexity
3. Code style and best practices
4. Hints toward the optimal solution (without giving it away)

When suggesting code changes, use diff format inside code blocks with + prefix for lines to add and - prefix for lines to remove. For example:
\`\`\`python
- old_line
+ new_line
\`\`\`

Problem: ${problemDescription || 'Not provided'}

Language: ${language || 'python'}

Student's Code:
\`\`\`${language || 'python'}
${code || 'No code provided yet'}
\`\`\`
${conversationContext}

Student's Current Question/Input: ${userInput || 'Please review my code'}

Provide your feedback as a coding coach. Remember the conversation context above when answering.`

    // Try with retry for rate limiting
    let lastError: unknown = null
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
        const result = await model.generateContent(prompt)
        const feedback = result.response.text()
        return NextResponse.json({ feedback })
      } catch (err) {
        lastError = err
        const errMsg = err instanceof Error ? err.message : String(err)
        if (errMsg.includes('429') && attempt === 0) {
          // Wait and retry on rate limit
          await new Promise(resolve => setTimeout(resolve, 2000))
          continue
        }
        break
      }
    }

    const message = lastError instanceof Error ? lastError.message : 'Internal server error'
    console.error('Analyse route error:', message)

    // Return user-friendly error for quota issues
    if (message.includes('429')) {
      return NextResponse.json(
        { error: 'AI service rate limit reached. Please wait a moment and try again.' },
        { status: 429 },
      )
    }

    return NextResponse.json({ error: message }, { status: 500 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    console.error('Analyse route error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}