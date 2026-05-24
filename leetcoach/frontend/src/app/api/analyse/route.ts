import { NextResponse } from 'next/server'

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

export async function POST(req: Request) {
  try {
    const { code, language, problemDescription, userInput, harshness, chatHistory } = await req.json()

    if (!code && !userInput) {
      return NextResponse.json(
        { error: 'Either code or userInput must be provided' },
        { status: 400 },
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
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

    // Call Gemini REST API directly (bypass SDK to avoid fetch issues)
    let lastError = ''
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        console.log(`Gemini API attempt ${attempt + 1}`)

        const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 1024 },
          }),
        })

        if (!res.ok) {
          const errorBody = await res.text()
          console.error(`Gemini API ${res.status}:`, errorBody)

          if (res.status === 429 && attempt < 2) {
            await new Promise(r => setTimeout(r, 2000 * (attempt + 1)))
            continue
          }

          lastError = `Gemini API error ${res.status}: ${errorBody}`
          break
        }

        const data = await res.json()
        const feedback =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join('') ||
          ''

        if (!feedback) {
          console.error('Empty response from Gemini:', JSON.stringify(data).slice(0, 500))
          lastError = 'Gemini returned an empty response'
          break
        }

        return NextResponse.json({ feedback })
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err)
        console.error(`Gemini fetch attempt ${attempt + 1} error:`, lastError)

        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 1500 * (attempt + 1)))
          continue
        }
      }
    }

    // Friendly error messages
    if (lastError.includes('429')) {
      return NextResponse.json(
        { error: 'AI rate limit reached. Please wait a moment and try again.' },
        { status: 429 },
      )
    }

    return NextResponse.json(
      { error: `Could not get AI response: ${lastError}` },
      { status: 500 },
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    console.error('Analyse route error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}