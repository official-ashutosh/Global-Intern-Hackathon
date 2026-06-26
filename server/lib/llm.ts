import "dotenv/config";
import { streamText, type CoreMessage } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

export type LLMMode = "openai" | "azure" | "mock";

export function detectMode(): LLMMode {
  if (process.env.AZURE_OPENAI_API_KEY && process.env.AZURE_OPENAI_ENDPOINT) {
    return "azure";
  }
  if (process.env.OPENAI_API_KEY) return "openai";
  return "mock";
}

function makeModel() {
  const mode = detectMode();
  if (mode === "azure") {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT!.replace(/\/+$/, "");
    const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o-mini";
    // Azure OpenAI is OpenAI-API-compatible at this URL shape:
    //   {endpoint}/openai/deployments/{deployment}
    const azure = createOpenAI({
      apiKey: process.env.AZURE_OPENAI_API_KEY!,
      baseURL: `${endpoint}/openai/deployments/${deployment}`,
      headers: {
        "api-key": process.env.AZURE_OPENAI_API_KEY!,
      },
      compatibility: "compatible",
    });
    return { model: azure(deployment), mode };
  }
  if (mode === "openai") {
    const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY! });
    return { model: openai("gpt-4o-mini"), mode };
  }
  return { model: null, mode };
}

export interface LlmStreamArgs {
  system: string;
  messages: CoreMessage[];
  temperature?: number;
  maxTokens?: number;
}

/** Returns an async iterable of text chunks. Falls back to mock if no key. */
export async function* llmStream({
  system,
  messages,
  temperature = 0.5,
  maxTokens = 900,
}: LlmStreamArgs): AsyncGenerator<string> {
  const { model, mode } = makeModel();
  if (mode === "mock" || !model) {
    yield* mockStream(messages);
    return;
  }
  try {
    const result = await streamText({
      model,
      system,
      messages,
      temperature,
      maxTokens,
    });
    for await (const chunk of result.textStream) {
      yield chunk;
    }
  } catch (err) {
    console.error("[llm] real provider failed, falling back to mock:", err);
    yield* mockStream(messages);
  }
}

// ── Deterministic mock streamer ──────────────────────────────────
// Streams text token-by-token with realistic timing so the UI feels live
// even without an API key.
async function* mockStream(messages: CoreMessage[]): AsyncGenerator<string> {
  // The route handlers pre-bake the desired response text and pass it as
  // the last assistant message under a special hidden role. If absent, we
  // fall through to a generic acknowledgement.
  const baked = findBakedResponse(messages);
  const text = baked ?? "I am running in offline demo mode without an LLM key configured.";
  // Tokenize on word + whitespace boundaries to feel real
  const tokens = text.match(/(\s+|[^\s]+)/g) ?? [text];
  for (const t of tokens) {
    yield t;
    await sleep(jitter(18, 38));
  }
}

function findBakedResponse(messages: CoreMessage[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]!;
    if (m.role === "system" && typeof m.content === "string" && m.content.startsWith("__BAKED__:")) {
      return m.content.slice("__BAKED__:".length);
    }
  }
  return null;
}

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}
function jitter(min: number, max: number) {
  return Math.floor(Math.random() * (max - min)) + min;
}
