import "dotenv/config";
import express from "express";
import cors from "cors";
import { classifyHandler } from "./routes/classify.js";
import { roadmapHandler } from "./routes/roadmap.js";
import { reportHandler } from "./routes/report.js";
import { chatHandler } from "./routes/chat.js";
import { detectMode } from "./lib/llm.js";

const app = express();
const PORT = Number(process.env.PORT) || 8787;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mode: detectMode() });
});

app.post("/api/classify", classifyHandler);
app.post("/api/roadmap", roadmapHandler);
app.post("/api/report", reportHandler);
app.post("/api/chat", chatHandler);

app.listen(PORT, () => {
  const mode = detectMode();
  const banner =
    mode === "mock"
      ? "MOCK (no API key — using deterministic streaming responses)"
      : mode === "azure"
        ? `AZURE OPENAI (${process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o-mini"})`
        : "OPENAI (gpt-4o-mini)";
  console.log(`\n  CryptoAtlas AI server`);
  console.log(`  ─────────────────────`);
  console.log(`  http://localhost:${PORT}`);
  console.log(`  AI provider: ${banner}\n`);
});
