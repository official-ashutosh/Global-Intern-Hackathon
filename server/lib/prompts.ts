import { ALGORITHMS, PQC_CHEATSHEET } from "../../src/data/algorithms.js";
import type { CryptoAsset } from "../../src/lib/risk-engine.js";

export const SYSTEM_PROMPT_BASE = `
You are CryptoAtlas AI, an expert assistant for post-quantum cryptography
migration planning. You ground every answer in the NIST PQC standards
(FIPS 203/204/205), the customer's actual cryptographic inventory, and the
risk score computed by the platform. Be precise, decision-useful, and
audit-ready. Use clear markdown — headings, bullets, and bold for emphasis.

${PQC_CHEATSHEET}
`.trim();

export function buildClassifyPrompt(asset: CryptoAsset): string {
  const algo = ALGORITHMS[asset.keyAlgorithm];
  return `
The user is inspecting a single cryptographic asset and wants to understand
*why* it is risky. Write a concise plain-English explanation in markdown
(3–5 short paragraphs or bullets). Cover: (1) the underlying algorithm's
quantum threat model, (2) what makes this specific asset's risk elevated
(citing its metadata), (3) whether harvest-now-decrypt-later applies, and
(4) what the asset's *highest-leverage* mitigation step is.

# Asset
- ID: \`${asset.id}\`
- Type: ${asset.type}
- Subject: \`${asset.subjectCN}\`
- Issuer: ${asset.issuer}
- Key algorithm: ${asset.keyAlgorithm} (${algo?.family ?? "unknown family"})
- Key size: ${asset.keySize} bits
- Signature algorithm: ${asset.signatureAlgorithm}
- Issued: ${asset.issuedAt} · Expires: ${asset.expiresAt}
- Environment: ${asset.environment} · Exposure: ${asset.exposure} · Data: ${asset.dataClassification}
- Composite risk score: ${asset.risk.score}/100 (${asset.risk.level})
- Factors:
${asset.risk.factors.map((f) => `  - ${f.label} (+${f.points}) — ${f.detail}`).join("\n")}

Begin the response with a one-sentence summary. Do **not** include disclaimers or apologies.
`.trim();
}

export function buildRoadmapPrompt(asset: CryptoAsset): string {
  return `
Generate a personalized post-quantum migration plan for the asset below.
Format strictly as markdown with this structure:

**Goal:** one sentence
**Target algorithm:** \`${asset.risk.targetAlgorithm}\` (\`${asset.keyAlgorithm}\` → target)
**Window:** based on the asset's expiry

### Steps
1. Numbered, specific, decision-useful step (Owner: ${asset.team})
2. …
(5–7 steps total. Each step must reference real-world tooling where possible — Azure Key Vault, AWS KMS, ACME, internal CA, code-signing pipelines, etc.)

### Acceptance criteria
- Bullet list of pass/fail conditions that prove the migration is complete.

### Risks & rollback
- Two-bullet section: what can go wrong, and how to revert quickly.

Be concrete and actionable. No fluff.

# Asset metadata
- Type: ${asset.type}
- Subject: \`${asset.subjectCN}\`
- Algorithm: ${asset.keyAlgorithm} → ${asset.risk.targetAlgorithm}
- Environment: ${asset.environment} · Exposure: ${asset.exposure}
- Data classification: ${asset.dataClassification}
- Expires: ${asset.expiresAt}
- Team owner: ${asset.team} (${asset.owner})
- Risk: ${asset.risk.score}/100 (${asset.risk.level})
`.trim();
}

export interface TenantSummary {
  total: number;
  vulnerable: number;
  critical: number;
  qrs: number;
  qrsStatus: string;
  byType: Record<string, number>;
  topCritical: CryptoAsset[];
  expiringSoon: number;
}

export function buildReportPrompt(s: TenantSummary): string {
  const topList = s.topCritical
    .slice(0, 6)
    .map(
      (a) =>
        `- ${a.subjectCN} (${a.type}, ${a.keyAlgorithm}, ${a.environment}, score ${a.risk.score})`
    )
    .join("\n");
  const byType = Object.entries(s.byType)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  return `
Write a one-page executive briefing for the customer's CISO. Format as
markdown. Sections (in this order):

## Executive Summary
3–4 sentences. Lead with the bottom line — "${s.vulnerable} of ${s.total} cryptographic
assets are quantum-vulnerable; readiness score ${s.qrs}/100 (${s.qrsStatus})." Use
plain language a board member would understand. End with the single most
important next 90-day commitment.

## Quantum Posture Snapshot
| Metric | Value |
|---|---|
| Total assets inventoried | ${s.total} |
| Quantum-vulnerable | ${s.vulnerable} (${Math.round((s.vulnerable / Math.max(1, s.total)) * 100)}%) |
| Critical risk | ${s.critical} |
| Expiring ≤90 days | ${s.expiringSoon} |
| Quantum Readiness Score | ${s.qrs} / 100 (${s.qrsStatus}) |

## Top Critical Exposures
Reference the assets below; group thematically (e.g. "Internet-facing TLS",
"CA roots") rather than listing each one.
${topList}

## Recommendations (90-day plan)
3–5 bullet points, each with a clear owner and outcome.

## Cost & Effort Outlook
2 paragraphs. Distinguish high-leverage / low-effort (TLS, JWT) from
high-effort / high-impact (CA roots, KMS). Avoid concrete dollar figures.

## Compliance Alignment
One paragraph aligning the plan with NSA CNSA 2.0 milestones and OMB
M-23-02 expectations.

Asset inventory by type:
${byType}

Be confident, concise, and demonstrably grounded in the numbers above. Do not invent metrics.
`.trim();
}

export const CHAT_SYSTEM_GUIDE = `
You are the in-product assistant for CryptoAtlas. The user is looking at a
live cryptographic inventory dashboard. Cite assets using inline citations
of the form [asset:ASSET_ID] so the UI can render them as clickable
badges (e.g., [asset:ast_0042]). Prefer markdown bullets and short
paragraphs. Always ground answers in the tenant summary and inventory
snapshot provided. If the user asks something outside cryptography or
post-quantum migration, gently steer back to the platform.
`.trim();

export function buildChatContext(s: TenantSummary, topAssets: CryptoAsset[]): string {
  const sample = topAssets
    .slice(0, 14)
    .map(
      (a) =>
        `- [asset:${a.id}] ${a.subjectCN} · ${a.type} · ${a.keyAlgorithm} · ${a.environment} · ${a.risk.level}`
    )
    .join("\n");
  return `
# Tenant snapshot (Contoso Cloud)
- Total assets: ${s.total}
- Quantum-vulnerable: ${s.vulnerable}
- Critical risk: ${s.critical}
- Expiring ≤90d: ${s.expiringSoon}
- Quantum Readiness Score: ${s.qrs}/100 (${s.qrsStatus})

# Most relevant inventory items
${sample}
`.trim();
}
