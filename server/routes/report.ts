import type { Request, Response } from "express";
import { getAllAssets } from "../../src/data/mock-assets.js";
import { computeTenantQRS } from "../../src/lib/risk-engine.js";
import { daysUntil } from "../../src/lib/utils.js";
import {
  SYSTEM_PROMPT_BASE,
  buildReportPrompt,
  type TenantSummary,
} from "../lib/prompts.js";
import { mockReport } from "../lib/mock.js";
import { detectMode, llmStream } from "../lib/llm.js";
import { openSSE, sendEnd, sendError, sendToken, batchStream } from "../lib/sse.js";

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
    .slice(0, 8);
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

export async function reportHandler(req: Request, res: Response) {
  openSSE(res);
  const aborted = { value: false };
  res.on("close", () => {
    aborted.value = true;
  });

  try {
    const summary = buildSummary();
    const baked = mockReport(summary);
    const userPrompt = buildReportPrompt(summary);
    const messages =
      detectMode() === "mock"
        ? [
            { role: "system" as const, content: `__BAKED__:${baked}` },
            { role: "user" as const, content: userPrompt },
          ]
        : [{ role: "user" as const, content: userPrompt }];

    const stream = llmStream({
      system: SYSTEM_PROMPT_BASE,
      messages,
      temperature: 0.4,
      maxTokens: 1500,
    });
    for await (const chunk of batchStream(stream)) {
      if (aborted.value) return;
      sendToken(res, chunk);
    }
    sendEnd(res);
  } catch (err) {
    console.error("[report] error:", err);
    sendError(res, (err as Error).message ?? "stream error");
  }
}
