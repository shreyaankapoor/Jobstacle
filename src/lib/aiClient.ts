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
  const model = opts.model || process.env.GEMINI_MODEL || "chat-bison-001";
  const apiVersion = process.env.GEMINI_API_VERSION || "v1";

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

  const messages = opts.messages || [];
  const contents = messages.map((m: any) => ({ role: m.role || "user", parts: [{ text: m.content }] }));

  const params: any = { contents };
  const generationConfig: any = {};
  if (opts.temperature != null) generationConfig.temperature = opts.temperature;
  if (opts.max_output_tokens != null) generationConfig.maxOutputTokens = opts.max_output_tokens;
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
