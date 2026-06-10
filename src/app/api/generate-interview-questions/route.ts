import { logger } from "@/lib/logger";
import { SYSTEM_PROMPT, generateQuestionsPrompt } from "@/lib/prompts/generate-questions";
import { NextResponse } from "next/server";

export const maxDuration = 60;

// Gemini occasionally returns transient errors (503 UNAVAILABLE when the model
// is overloaded, 429 rate limit, or 500). Retry those a few times with
// exponential backoff before giving up.
const RETRYABLE_STATUS = new Set([429, 500, 503]);
const MAX_RETRIES = 4;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(req: Request) {
  logger.info("generate-interview-questions request received");

  try {
    const body = await req.json();

    const prompt = `
${SYSTEM_PROMPT}

${generateQuestionsPrompt(body)}
`;

    const requestBody = JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    });

    let data: any;
    let lastError = "";

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: requestBody,
        }
      );

      data = await response.json();

      if (response.ok) {
        lastError = "";
        break;
      }

      lastError = JSON.stringify(data);

      // Only retry on transient errors; fail fast on everything else.
      if (!RETRYABLE_STATUS.has(response.status) || attempt === MAX_RETRIES) {
        break;
      }

      // Exponential backoff with jitter: ~0.8s, 1.6s, 3.2s, 6.4s.
      const delay = 2 ** attempt * 800 + Math.floor(Math.random() * 400);
      logger.warn(
        `Gemini returned ${response.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`
      );
      await sleep(delay);
    }

    if (lastError) {
      throw new Error(lastError);
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    logger.info("Interview questions generated successfully");

    return NextResponse.json(
      {
        response: text,
      },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Error generating interview questions", error);

    // Surface a clearer status/message for transient overloads so the client
    // can show a "try again" message instead of a generic 500.
    const message = String((error as any)?.message ?? error);
    const isOverloaded =
      message.includes("UNAVAILABLE") || message.includes('"code":503');
    const isRateLimited =
      message.includes("RESOURCE_EXHAUSTED") || message.includes('"code":429');

    if (isOverloaded || isRateLimited) {
      return NextResponse.json(
        {
          error: isOverloaded
            ? "The AI model is currently busy. Please try again in a few moments."
            : "Too many requests right now. Please wait a moment and try again.",
          retryable: true,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error: "internal server error",
        detail: message,
      },
      { status: 500 }
    );
  }
}