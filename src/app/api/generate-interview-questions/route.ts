import { logger } from "@/lib/logger";
import { SYSTEM_PROMPT, generateQuestionsPrompt } from "@/lib/prompts/generate-questions";
import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(req: Request) {
  logger.info("generate-interview-questions request received");

  try {
    const body = await req.json();

    const prompt = `
${SYSTEM_PROMPT}

${generateQuestionsPrompt(body)}

Return response strictly in JSON format like:
{
  "questions": ["q1", "q2", "q3"]
}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    logger.info("Interview questions generated successfully");

    return NextResponse.json(
      {
        response: text,
      },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Error generating interview questions", error);

    return NextResponse.json(
      {
        error: "internal server error",
        detail: String((error as any)?.message ?? error),
      },
      { status: 500 }
    );
  }
}