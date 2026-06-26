<div align="center">

# CryptoAtlas

**AI-powered cryptographic discovery and post-quantum migration intelligence.**

*Map the road to quantum safety across your entire enterprise.*

</div>

---

CryptoAtlas is a demo-grade SPA that simulates an enterprise-wide
cryptographic asset inventory and risk-scoring platform aligned with the
NIST PQC standards (FIPS 203/204/205) and NSA CNSA 2.0. It pairs a
richly designed dashboard with a streaming LLM backend that can run
**fully offline** in mock mode (zero API keys required) — perfect for
hackathons, conference demos, and exploratory product reviews.

## Features

- **Landing + Quantum Scan** — animated radar discovery sequence that
  transitions into the live workspace.
- **Dashboard** — Quantum Readiness Score gauge, KPI strip with
  sparklines, algorithm donut, HNDL heatmap, expiration timeline, top
  critical assets, AI insight card, and activity feed.
- **Inventory** — 250 reproducible assets (TLS certs, code-signing,
  KMS keys, SSH, JWT, VPN/IPsec, CA roots/intermediates, S/MIME) in a
  TanStack-Table grid with filters and a detail drawer.
- **Per-asset AI** — *Why is this risky?* and *Personalized migration
  plan* — each streamed in real time from the backend.
- **Migration Roadmap** — five swimlanes (≤30 / ≤90 / ≤180 / ≤365 /
  beyond) with per-asset cards and team filters.
- **Executive Report** — one-page CISO-grade briefing streamed live,
  with **Print to PDF**, **Copy**, and **Download Markdown** actions.
- **Conversational AI panel** (`Cmd+J`) — full chat with `[asset:id]`
  citations that render as clickable badges to drill straight into
  inventory.
- **Command palette** (`Cmd+K`) — global nav, asset search, AI shortcuts,
  filters, theme toggle, replay scan.
- **Hackathon-grade polish** — quantum gradient design system, aurora
  background, glass surfaces, framer-motion micro-interactions, dark
  first, print-safe.

## Stack

| Layer | Tooling |
|---|---|
| UI | React 18, Vite 5, TypeScript (strict), Tailwind 3, framer-motion, shadcn-style primitives on Radix, lucide-react, Recharts, TanStack Table, cmdk, sonner |
| State | Zustand (with persist), TanStack Query, React Router 6 |
| Server | Express 4, Vercel AI SDK (`ai` v4), `@ai-sdk/openai`, tsx watch |
| AI | OpenAI · Azure OpenAI · deterministic mock fallback (no key required) |

## Quick start

```bash
# Install
npm install

# Run web + API together
npm run dev
```

The web app is served on **http://localhost:5173** and the streaming AI
API on **http://localhost:8787** (proxied at `/api/*`).

> If you don't supply any API keys, CryptoAtlas runs in **MOCK mode** —
> every AI surface still streams realistic content from baked-in
> per-endpoint responses so the demo never fails.

## Configuring an LLM (optional)

Copy `.env.example` to `.env` and supply **one** of:

```ini
# Standard OpenAI
OPENAI_API_KEY=sk-...

# Azure OpenAI (takes precedence if both are set)
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_DEPLOYMENT=gpt-4o-mini
```

The server logs which provider it picked at boot:

```
  CryptoAtlas AI server
  ─────────────────────
  http://localhost:8787
  AI provider: MOCK (no API key — using deterministic streaming responses)
```

## Demo script (3 minutes)

1. **Open `/`.** The hero sells the platform. Click **"Run live quantum scan"**.
2. **Scan animation plays.** Radar + log lines + counters; auto-routes to `/dashboard`.
3. **Dashboard.** Walk through:
   - The **Quantum Readiness Score** gauge — a single number a CISO can act on.
   - The **HNDL heatmap** — every cell is the intersection of data
     classification and exposure, the prime harvest-now-decrypt-later
     surface.
   - The **AI insight card** at the top — rotating one-liners grounded
     in the inventory.
4. **Hit `⌘K`.** Show the command palette: navigate, filter to *Critical*
   assets, search for *RSA*.
5. **Open any critical asset.** The drawer's *Risk · AI* tab streams the
   personalised classification; *Migration · AI* tab streams a numbered
   plan with steps and acceptance criteria.
6. **Roadmap.** Show the 5 swimlanes and how renewal windows align to a
   phased plan.
7. **Hit "Executive Report"** in the topbar. Streamed one-page briefing,
   then **Print to PDF** lays out a clean print.
8. **Hit `⌘J` (or "Ask CryptoAtlas").** Ask *"What are my biggest quantum
   risks right now?"* — citations render as clickable asset badges.

## Architecture

```
   ┌──────────────────────┐         ┌──────────────────────┐
   │  Vite SPA · :5173    │  /api/* │ Express AI · :8787   │
   │  React 18, TS strict │ ───────►│ SSE streams · ai SDK │
   │  Zustand + Router    │         │ OpenAI · Azure · mock│
   └──────────────────────┘         └──────────────────────┘
```

- **Domain layer** lives under `src/data/` and `src/lib/`:
  `algorithms.ts` (NIST PQC reference + replacements), `risk-engine.ts`
  (composite scoring + tenant QRS), `mock-assets.ts` (seeded 250-asset
  generator).
- **AI prompts** are isolated in `server/lib/prompts.ts`. Each route
  builds its prompt from the live tenant snapshot, then calls
  `llmStream()` which transparently falls back to deterministic mock
  responses when no API key is set.
- **Frontend AI client** is a tiny SSE parser at `src/lib/ai-client.ts`
  with four typed entry points (`streamChat`, `streamClassify`,
  `streamRoadmap`, `streamReport`) — each returns a `StreamHandle` with
  `.abort()` so the UI can implement *Stop* / *Regenerate*.

## Project layout

```
.
├── server/                # Express + AI SDK (port 8787)
│   ├── index.ts           # bootstrap + provider banner
│   ├── lib/
│   │   ├── llm.ts         # OpenAI / Azure / mock factory
│   │   ├── mock.ts        # deterministic streaming responses
│   │   ├── prompts.ts     # system + per-endpoint prompts
│   │   └── sse.ts         # SSE helpers
│   └── routes/
│       ├── chat.ts
│       ├── classify.ts
│       ├── report.ts
│       └── roadmap.ts
└── src/
    ├── components/        # Markdown + shadcn-style UI primitives
    ├── data/              # algorithms, mock assets, activity feed
    ├── features/
    │   ├── ai/            # ChatPanel, ExecutiveReportModal
    │   ├── asset/         # detail drawer, AsyncAiCard
    │   ├── dashboard/     # all widgets
    │   ├── inventory/     # table, filters, badges
    │   └── shell/         # AppShell, Sidebar, Topbar, CommandPalette
    ├── lib/               # ai-client, risk-engine, utils
    ├── routes/            # landing, scan, dashboard, inventory, roadmap, ...
    ├── store/             # Zustand app store
    └── styles/            # globals.css with design tokens + print
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run web (5173) + API (8787) concurrently |
| `npm run dev:web` | Vite dev server only |
| `npm run dev:server` | Express + tsx watch only |
| `npm run typecheck` | `tsc --noEmit` over web + server |
| `npm run build` | Production build |
| `npm run preview` | Preview built bundle |

## Demo data

All 250 inventory items are generated from a single seed
(`cryptoatlas-demo-2026`) so the same set appears every run, every
machine. To bump distributions or add a new asset type, edit
[`src/data/mock-assets.ts`](src/data/mock-assets.ts).

## Disclaimer

CryptoAtlas is a self-contained demonstration. It does not connect to
real cryptographic estates, does not implement live discovery, and
should not be used to make production migration decisions. The risk
model is illustrative and aligned with — but not a substitute for —
NSA CNSA 2.0 and OMB M-23-02 guidance.

---

*Built with care for the post-quantum decade.*
# Global-Intern-Hackathon
