/* Lightweight AI client adapter to switch between OpenAI and Gemini-like endpoints.
   - Uses `AI_PROVIDER` env var to pick provider: 'openai' or 'gemini'.
   - For 'openai' it will dynamically require the `openai` package.
   - For 'gemini' it will POST to `GEMINI_API_URL` or Google Generative Language endpoint using `GEMINI_API_KEY`.
   Note: Gemini/Google request/response shapes vary between providers. This adapter attempts
   a minimal compatibility layer for `chat.completions.create({...})` used in this project.
*/

const provider = process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "openai");
const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || "";

async function geminiCreate(opts: any) {
  // Prefer using the installed @google/generative-ai SDK when present.
  // Call sites in this project hardcode OpenAI model names like "gpt-4o" for
  // historical reasons. When running against Gemini those names are invalid
  // (404 model not found), so only honor a caller-provided model when it is
  // actually a Gemini model; otherwise fall back to GEMINI_MODEL.
  const requestedModel = typeof opts.model === "string" ? opts.model : "";
  const isGeminiModel = /^(models\/)?gemini[\w.-]*$/i.test(requestedModel);
  const model =
    (isGeminiModel ? requestedModel : "") ||
    process.env.GEMINI_MODEL ||
    "gemini-1.5-flash";
  // JSON mode (responseMimeType) is only available on the v1beta API. Default
  // to v1beta so structured-output calls in this project work out of the box.
  const apiVersion = process.env.GEMINI_API_VERSION || "v1beta";

  let GoogleGen: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    GoogleGen = require("@google/generative-ai");
  } catch (e) {
    throw new Error("@google/generative-ai is not installed. Run `npm install @google/generative-ai` to use Gemini provider.");
  }

  const { GoogleGenerativeAI } = GoogleGen;
  if (!GoogleGenerativeAI) {
    throw new Error("@google/generative-ai did not export GoogleGenerativeAI");
  }

  const genai = new GoogleGenerativeAI(apiKey);
  const requestOptions = { apiVersion };
  const modelClient = genai.getGenerativeModel({ model }, requestOptions);

  // Gemini has no dedicated "system" role; fold system messages into the
  // first user turn so instructions are preserved.
  const messages = opts.messages || [];
  const systemText = messages
    .filter((m: any) => m.role === "system")
    .map((m: any) => m.content)
    .join("\n\n");
  const nonSystem = messages.filter((m: any) => m.role !== "system");
  const contents = nonSystem.map((m: any, index: number) => {
    const role = m.role === "assistant" ? "model" : "user";
    const text =
      index === 0 && systemText ? `${systemText}\n\n${m.content}` : m.content;

    return { role, parts: [{ text }] };
  });
  if (contents.length === 0 && systemText) {
    contents.push({ role: "user", parts: [{ text: systemText }] });
  }

  const params: any = { contents };
  const generationConfig: any = {};
  if (opts.temperature != null) generationConfig.temperature = opts.temperature;
  if (opts.max_output_tokens != null) generationConfig.maxOutputTokens = opts.max_output_tokens;
  // Honor OpenAI-style JSON mode so JSON.parse on the result succeeds.
  // responseMimeType is only supported on the v1beta API; sending it on v1
  // returns a 400 "Unknown name responseMimeType". The stripCodeFences()
  // safety net handles JSON extraction when this can't be set.
  if (opts.response_format?.type === "json_object" && apiVersion !== "v1") {
    generationConfig.responseMimeType = "application/json";
  }
  if (Object.keys(generationConfig).length > 0) params.generationConfig = generationConfig;

  try {
    const result = await modelClient.generateContent(params);
    const resp = result?.response;
    let text = "";
    if (resp) {
      try {
        // SDK enhances response with helper methods like `.text()`
        if (typeof resp.text === "function") {
          text = resp.text();
        } else if (resp.candidates && resp.candidates[0] && resp.candidates[0].content) {
          const parts = resp.candidates[0].content.parts || [];
          text = parts.map((p: any) => p.text || "").join("");
        } else {
          text = JSON.stringify(resp);
        }
      } catch (e) {
        text = JSON.stringify(resp);
      }
    }

    // Safety net: strip markdown code fences if the model wrapped JSON output.
    text = stripCodeFences(text);

    return { choices: [{ message: { content: text } }] };
  } catch (err: any) {
    // Surface helpful message for model/version mismatches
    const msg = err?.message || String(err);
    if (msg.includes("not found for API version") || msg.includes("is not found")) {
      throw new Error(`${msg} — try setting GEMINI_API_VERSION to 'v1' or choose a different GEMINI_MODEL. Call the SDK's list models API to inspect available models.`);
    }
    throw err;
  }
}

function stripCodeFences(text: string): string {
  if (!text) {
    return text;
  }
  const trimmed = text.trim();
  // Remove a leading ```json / ``` fence and a trailing ``` fence if present.
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }

  return trimmed;
}

function createOpenAIClient(apiKey: string) {
  // Dynamically require to avoid hard dependency if using Gemini only
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { OpenAI } = require("openai");
  const client = new OpenAI({ apiKey, maxRetries: 5, dangerouslyAllowBrowser: true });
  return client;
}

let client: any = null;

if (provider === "openai") {
  client = createOpenAIClient(apiKey);
} else {
  client = {
    chat: {
      completions: {
        create: geminiCreate,
      },
    },
  };
}

export default client;
