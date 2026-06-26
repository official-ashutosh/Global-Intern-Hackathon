import type { Request, Response } from "express";
import { getAllAssets } from "../../src/data/mock-assets.js";
import { computeTenantQRS } from "../../src/lib/risk-engine.js";
import { daysUntil } from "../../src/lib/utils.js";
import {
  CHAT_SYSTEM_GUIDE,
  SYSTEM_PROMPT_BASE,
  buildChatContext,
  type TenantSummary,
} from "../lib/prompts.js";
import { mockChat } from "../lib/mock.js";
import { detectMode, llmStream } from "../lib/llm.js";
import { openSSE, sendEnd, sendError, sendToken, batchStream } from "../lib/sse.js";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

function buildSummary(): TenantSummary {
  const assets = getAllAssets();
  const vulnerable = assets.filter((a) => !a.risk.isPostQuantum).length;
  const critical = assets.filter((a) => a.risk.level === "Critical").length;
  const expiringSoon = assets.filter((a) => {
    const d = daysUntil(a.expiresAt);
    return d >= 0 && d <= 90;
  }).length;
  const byType = assets.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {});
  const topCritical = [...assets]
    .sort((a, b) => b.risk.score - a.risk.score)
    .slice(0, 14);
  const qrs = computeTenantQRS(assets);
  return {
    total: assets.length,
    vulnerable,
    critical,
    qrs: qrs.score,
    qrsStatus: qrs.status,
    byType,
    topCritical,
    expiringSoon,
  };
}

export async function chatHandler(req: Request, res: Response) {
  const { messages } = (req.body ?? {}) as { messages?: ChatMessage[] };
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array required" });
  }

  openSSE(res);
  const aborted = { value: false };
  res.on("close", () => {
    aborted.value = true;
  });

  try {
    const summary = buildSummary();
    const ctx = buildChatContext(summary, summary.topCritical);
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const baked = lastUser ? mockChat(lastUser.content, ctx) : mockChat("", ctx);

    const system = `${SYSTEM_PROMPT_BASE}\n\n${CHAT_SYSTEM_GUIDE}\n\n${ctx}`;

    const llmMessages =
      detectMode() === "mock"
        ? [
            ...messages,
            { role: "system" as const, content: `__BAKED__:${baked}` },
          ]
        : messages;

    const stream = llmStream({
      system,
      messages: llmMessages,
      temperature: 0.55,
      maxTokens: 700,
    });
    for await (const chunk of batchStream(stream)) {
      if (aborted.value) return;
      sendToken(res, chunk);
    }
    sendEnd(res);
  } catch (err) {
    console.error("[chat] error:", err);
    sendError(res, (err as Error).message ?? "stream error");
  }
}
