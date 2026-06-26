import type { Request, Response } from "express";
import { findAsset } from "../../src/data/mock-assets.js";
import { SYSTEM_PROMPT_BASE, buildClassifyPrompt } from "../lib/prompts.js";
import { mockClassify } from "../lib/mock.js";
import { detectMode, llmStream } from "../lib/llm.js";
import { openSSE, sendEnd, sendError, sendToken, batchStream } from "../lib/sse.js";

export async function classifyHandler(req: Request, res: Response) {
  const { assetId } = req.body as { assetId?: string };
  if (!assetId) return res.status(400).json({ error: "assetId required" });
  const asset = findAsset(assetId);
  if (!asset) return res.status(404).json({ error: "asset not found" });

  openSSE(res);
  const aborted = { value: false };
  res.on("close", () => {
    aborted.value = true;
  });

  try {
    const baked = mockClassify(asset);
    const userPrompt = buildClassifyPrompt(asset);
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
      maxTokens: 700,
    });
    for await (const chunk of batchStream(stream)) {
      if (aborted.value) return;
      sendToken(res, chunk);
    }
    sendEnd(res);
  } catch (err) {
    console.error("[classify] error:", err);
    sendError(res, (err as Error).message ?? "stream error");
  }
}
