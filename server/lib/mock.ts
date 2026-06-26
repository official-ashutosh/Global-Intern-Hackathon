import { ALGORITHMS, isPQC } from "../../src/data/algorithms.js";
import type { CryptoAsset } from "../../src/lib/risk-engine.js";
import { fmtDate } from "../../src/lib/utils.js";

/**
 * Deterministic, high-quality fallback content used when no LLM API key is
 * configured. These functions return *complete* markdown strings; the
 * streaming layer chops them into tokens for live-typing UX.
 */

export function mockClassify(asset: CryptoAsset): string {
  const algo = ALGORITHMS[asset.keyAlgorithm];
  const pq = isPQC(asset.keyAlgorithm);

  if (pq) {
    return `**${asset.subjectCN}** already uses **${asset.keyAlgorithm}**, a NIST-standardized post-quantum algorithm. No migration action is required.

- ${algo?.notes ?? "This algorithm is quantum-safe."}
- Continue monitoring NIST FIPS revisions and renewal cadences.
- Verify hybrid mode is preserved end-to-end during dependent system upgrades.`;
  }

  const family = algo?.family ?? "RSA";
  const isHNDL =
    asset.dataClassification === "Restricted" ||
    asset.dataClassification === "Confidential";
  const internet = asset.exposure === "internet";

  const why =
    family === "RSA" || family === "DH" || family === "DSA"
      ? "Both algorithms rely on the hardness of integer factorization or the discrete-logarithm problem. **Shor's algorithm** solves both in polynomial time on a cryptographically relevant quantum computer (CRQC) — increasing the key size does not change the asymptotic class."
      : family === "ECC"
        ? "Elliptic-curve cryptography relies on the elliptic-curve discrete-log problem, which also collapses under **Shor's algorithm**. Moving from P-256 to P-384 only changes the constant factors."
        : `Grover's algorithm provides a quadratic speedup for brute-force search. ${asset.keyAlgorithm} retains usable security against quantum adversaries, but the effective margin shrinks.`;

  const hndl = isHNDL
    ? `Because this asset protects **${asset.dataClassification}** data, any encrypted traffic captured today could be decrypted retroactively once a CRQC exists. The harvest-now-decrypt-later (HNDL) risk is real and time-sensitive.`
    : `The data classification is **${asset.dataClassification}**, so HNDL pressure is modest — but migration is still the strategic direction.`;

  const exposure = internet
    ? "It is **internet-facing**, which puts it in the broadest possible attack surface."
    : asset.exposure === "internal"
      ? "It sits on internal networks, narrowing exposure but not eliminating insider or lateral-movement risk."
      : "It is air-gapped, which mitigates real-time threats but does not protect against firmware or supply-chain attacks.";

  const lever =
    asset.type === "TLS Certificate"
      ? `Pilot **hybrid TLS** (X25519 + ${asset.risk.targetAlgorithm}) at the next renewal — most modern clients negotiate this transparently.`
      : asset.type === "Code-Signing Certificate"
        ? `Adopt **${asset.risk.targetAlgorithm}** for new release signing immediately and dual-sign during the transition. Keep verifiers on the verifier side updated first.`
        : asset.type === "KMS Master Key"
          ? `Generate a new **${asset.risk.targetAlgorithm}** wrapping key and re-wrap data-encryption keys at next rotation. The data plane below this layer doesn't change.`
          : asset.type === "JWT Signing Key"
            ? `Roll a new **${asset.risk.targetAlgorithm}** signing key and add it to your JWKS alongside the current one. Old tokens stay verifiable; new ones are post-quantum.`
            : asset.type === "CA Root" || asset.type === "CA Intermediate"
              ? `Plan a **SLH-DSA-128s** or **ML-DSA-87** issuance for a parallel root, then gradually cross-sign and migrate subordinates. This is multi-quarter work — start now.`
              : `Schedule a rotation to **${asset.risk.targetAlgorithm}** within the asset's natural renewal window.`;

  return `**${asset.subjectCN}** uses **${asset.keyAlgorithm}**, which is vulnerable to large-scale quantum attack. ${why}

**Risk score ${asset.risk.score}/100 (${asset.risk.level})** breaks down across:
${asset.risk.factors.map((f) => `- ${f.label} *(+${f.points})* — ${f.detail}`).join("\n")}

${hndl} ${exposure}

**Highest-leverage step:** ${lever}

> Target: \`${asset.keyAlgorithm}\` → \`${asset.risk.targetAlgorithm}\` · Window closes around ${fmtDate(asset.expiresAt)}.`;
}

export function mockRoadmap(asset: CryptoAsset): string {
  const target = asset.risk.targetAlgorithm;
  const owner = asset.team;
  const env = asset.environment;

  const stepsByType = (): string => {
    switch (asset.type) {
      case "TLS Certificate":
        return [
          `1. **Pin the renewal date.** Add \`${asset.subjectCN}\` to the migration tracker; freeze ad-hoc rotations until the PQC profile is approved. *(Owner: ${owner})*`,
          `2. **Validate client compatibility.** Use \`tlsfingerprint\` / your APM tool to confirm ≥98% of clients support TLS 1.3 hybrid key exchange.`,
          `3. **Stand up a staging endpoint** with X25519 + \`${target}\` hybrid via your ingress (NGINX/Envoy/Azure Application Gateway). Run for 72h under production-mirror traffic.`,
          `4. **Cut over** by renewing the certificate to the hybrid profile through your ACME / internal CA pipeline. Keep a classical-only rollback profile pinned for 7 days.`,
          `5. **Verify** via SSL Labs / nmap-ssl-enum and confirm \`${target}\` appears in negotiated parameters. Update runbooks.`,
          `6. **Decommission** the legacy \`${asset.keyAlgorithm}\` certificate after the soak window.`,
        ].join("\n");
      case "Code-Signing Certificate":
        return [
          `1. **Inventory verifiers first.** Confirm every consuming pipeline can verify \`${target}\` signatures (Sigstore, Authenticode, GPG, internal). *(Owner: ${owner})*`,
          `2. **Issue a new \`${target}\` certificate** from your internal CA or a public CA that supports PQC. Bind to the same identity (subject CN).`,
          `3. **Dual-sign releases** for the transition window. Keep the legacy signature first to preserve trust on older clients.`,
          `4. **Shift consumers** by rolling out updated verifier libraries; track adoption via telemetry.`,
          `5. **Flip the primary signature** once verifier coverage exceeds 95%.`,
          `6. **Retire** \`${asset.keyAlgorithm}\` signing privileges and rotate the HSM slot.`,
        ].join("\n");
      case "SSH Key":
        return [
          `1. **Identify all authorized hosts** (\`authorized_keys\`) bound to \`${asset.subjectCN}\`. Inventory via your config-management tool. *(Owner: ${owner})*`,
          `2. **Generate** a new ed25519 key today as the bridge, with a follow-up to \`${target}\` once OpenSSH ships a stable PQC profile.`,
          `3. **Distribute** the new public key via your existing pipeline, in parallel with the old one.`,
          `4. **Cut deploy automation** to use the new key. Watch for failed jobs for 48h.`,
          `5. **Remove** the legacy key from \`authorized_keys\` across the fleet.`,
          `6. **Audit** access logs for any stale references.`,
        ].join("\n");
      case "KMS Master Key":
        return [
          `1. **Generate a new \`${target}\` master key** in the same KMS (Azure Key Vault Premium / AWS KMS HSM / GCP Cloud KMS). *(Owner: ${owner})*`,
          `2. **Re-wrap** all data-encryption keys (DEKs) under the new master key during their natural rotation. The data plane is untouched.`,
          `3. **Update aliases** so applications resolve to the new key transparently.`,
          `4. **Run a key-usage report** to confirm zero traffic on the legacy master key for 14 days.`,
          `5. **Disable** the legacy key (do not delete — keep for recoverability).`,
          `6. **Document** the new key purpose and rotation policy.`,
        ].join("\n");
      case "JWT Signing Key":
        return [
          `1. **Generate a new \`${target}\` signing key** and publish it to your JWKS with a fresh \`kid\`. *(Owner: ${owner})*`,
          `2. **Update the auth service** to sign new tokens with the new key while continuing to expose the old key for verification.`,
          `3. **Bake** old tokens (with the legacy \`kid\`) for one token-lifetime (typically 1h–24h).`,
          `4. **Remove** the legacy key from JWKS once the longest token lifetime has elapsed.`,
          `5. **Rotate** verifier library versions if needed for \`${target}\`.`,
          `6. **Monitor** auth error rates throughout the transition.`,
        ].join("\n");
      case "VPN/IPsec":
        return [
          `1. **Inventory peers.** Capture every peer device's PQC support state. *(Owner: ${owner})*`,
          `2. **Pilot a single tunnel** with hybrid IKEv2 (\`${target}\` + classical DH) per RFC 9370.`,
          `3. **Roll forward** site-by-site, prioritising long-haul / cross-border tunnels first (highest HNDL value).`,
          `4. **Validate** with packet captures and tunnel uptime metrics.`,
          `5. **Decommission** classical-only profiles once all peers are migrated.`,
          `6. **Update** runbooks and network diagrams.`,
        ].join("\n");
      case "CA Root":
      case "CA Intermediate":
        return [
          `1. **Stand up a parallel \`${target}\` CA** in your offline ceremony procedures. *(Owner: ${owner}) — this is a multi-quarter project.*`,
          `2. **Cross-sign** the new root with the existing root so trust extends to legacy verifiers.`,
          `3. **Begin issuing** new subordinate / leaf certificates from the PQC chain at every renewal opportunity.`,
          `4. **Track adoption** of the new root in client trust stores (Windows / macOS / iOS / Android / Linux distros).`,
          `5. **Phase out** legacy root issuance over the agreed-upon multi-year horizon.`,
          `6. **Plan ceremony** for eventual classical-only root retirement.`,
        ].join("\n");
      default:
        return [
          `1. **Inventory consumers** of this asset. *(Owner: ${owner})*`,
          `2. **Generate** a new \`${target}\` credential alongside the existing one.`,
          `3. **Migrate** services to the new credential in waves.`,
          `4. **Verify** zero usage of the legacy credential.`,
          `5. **Decommission** the legacy credential.`,
          `6. **Document** the migration in your CMDB.`,
        ].join("\n");
    }
  };

  return `**Goal:** Migrate \`${asset.subjectCN}\` from \`${asset.keyAlgorithm}\` to **${target}** without service disruption.
**Target algorithm:** \`${target}\`  
**Window:** by ${fmtDate(asset.expiresAt)} (natural renewal), or hybrid earlier if HNDL risk applies.

### Steps
${stepsByType()}

### Acceptance criteria
- New asset issued with key algorithm \`${target}\` and signature aligned to FIPS 204/205 where applicable.
- All consumers verified compatible (≥99% success rate in ${env}).
- Legacy asset usage drops to **zero** for 14 consecutive days before final retirement.
- Risk score in CryptoAtlas drops below **20**.

### Risks & rollback
- **Risk:** Verifier or peer device lacks PQC support. *Rollback:* keep classical certificate/key on a secondary endpoint until coverage catches up.
- **Risk:** Performance regression on resource-constrained endpoints. *Rollback:* the hybrid profile means traffic still falls back to a classical handshake — no outage.`;
}

export function mockReport(s: {
  total: number;
  vulnerable: number;
  critical: number;
  qrs: number;
  qrsStatus: string;
  expiringSoon: number;
  byType: Record<string, number>;
  topCritical: CryptoAsset[];
}): string {
  const vulnPct = Math.round((s.vulnerable / Math.max(1, s.total)) * 100);
  const themes = themeTopAssets(s.topCritical);
  const byTypeRows = Object.entries(s.byType)
    .map(([k, v]) => `| ${k} | ${v} |`)
    .join("\n");

  return `# CryptoAtlas Executive Briefing
*Tenant: Contoso Cloud · Prepared ${fmtDate(new Date())}*

## Executive Summary
Of **${s.total}** cryptographic assets inventoried across the enterprise,
**${s.vulnerable}** (${vulnPct}%) rely on quantum-vulnerable algorithms,
and **${s.critical}** are in the Critical band. The tenant's Quantum
Readiness Score is **${s.qrs}/100 (${s.qrsStatus})**. With **${s.expiringSoon}**
assets expiring in the next 90 days, the next quarter offers a
zero-overhead window to begin replacing classical primitives with NIST
post-quantum standards. The single highest-impact 90-day commitment is to
default new TLS issuance to hybrid X25519 + ML-KEM-768 across all
internet-facing services.

## Quantum Posture Snapshot

| Metric | Value |
|---|---|
| Total assets inventoried | ${s.total} |
| Quantum-vulnerable | ${s.vulnerable} (${vulnPct}%) |
| Critical risk | ${s.critical} |
| Expiring ≤90 days | ${s.expiringSoon} |
| Quantum Readiness Score | ${s.qrs} / 100 (${s.qrsStatus}) |

## Top Critical Exposures

${themes}

## Recommendations (90-day plan)

1. **Default new TLS to hybrid X25519 + ML-KEM-768** across all internet-exposed services. *Owner: Platform Security · Outcome: 100% of new certificates issued PQC-hybrid.*
2. **Initiate a parallel ML-DSA-65 code-signing pipeline.** *Owner: DevSecOps · Outcome: at least one production release dual-signed.*
3. **Stand up a SLH-DSA-128s shadow root CA.** *Owner: Identity & Access · Outcome: cross-signing arrangement complete.*
4. **Convert all KMS master keys protecting Restricted data** to PQC wrapping keys at next rotation. *Owner: Cloud Infrastructure.*
5. **Publish a PQC Standard Operating Procedure** for engineering teams. *Owner: Compliance · Outcome: published & socialised.*

## Cost & Effort Outlook

High-leverage / low-effort: TLS certificates and JWT signing keys can be
migrated transparently at their normal renewal cadence, with effort
measured in sprints rather than quarters. These wins move the readiness
score quickly and remove the largest HNDL surface.

High-effort / high-impact: Certificate authority roots and KMS master keys
are multi-quarter programmes because of their long validity and broad
dependency surface. Starting these workstreams now — while routine
migrations build muscle memory — keeps the organization out of crisis
mode when the standardised PQC mandates tighten.

## Compliance Alignment

This plan tracks **NSA CNSA 2.0 Phase 1 (2025–2027)** by piloting hybrid
TLS and stand-alone PQC signing across critical infrastructure, and
positions the organization for **OMB M-23-02** federal-system milestones.
Asset inventory and risk scoring satisfy the "complete cryptographic
inventory" baseline that all PQC migration directives require.

## Appendix · Inventory by Asset Type

| Asset type | Count |
|---|---|
${byTypeRows}

---
*Generated by CryptoAtlas AI · grounded on the live tenant inventory.*`;
}

function themeTopAssets(top: CryptoAsset[]): string {
  const tls = top.filter((a) => a.type === "TLS Certificate").length;
  const ca = top.filter((a) => a.type === "CA Root" || a.type === "CA Intermediate").length;
  const code = top.filter((a) => a.type === "Code-Signing Certificate").length;
  const kms = top.filter((a) => a.type === "KMS Master Key").length;
  const other = top.length - tls - ca - code - kms;
  const lines: string[] = [];
  if (tls)
    lines.push(
      `- **Internet-facing TLS certificates (${tls}).** These present the broadest HNDL surface — every captured handshake today is decryptable tomorrow.`
    );
  if (ca)
    lines.push(
      `- **Certificate authority infrastructure (${ca}).** Roots and intermediates have decade-long validity, making them the longest-tailed exposure even though their count is small.`
    );
  if (code)
    lines.push(
      `- **Code-signing certificates (${code}).** A compromise here lets an adversary forge legitimate-looking software releases retroactively.`
    );
  if (kms)
    lines.push(
      `- **KMS master keys (${kms}).** Each one wraps potentially thousands of data-encryption keys — migration here is the highest leverage move per asset.`
    );
  if (other)
    lines.push(
      `- **Other long-lived secrets (${other}).** Includes SSH keys, JWT signers, and IPsec credentials with broad reach into automated pipelines.`
    );
  return lines.join("\n") || "- No critical exposures in scope right now.";
}

export function mockChat(userMessage: string, context: string): string {
  const m = userMessage.toLowerCase();

  // Pull a couple of asset IDs out of the context for realistic citations.
  const idMatches = Array.from(context.matchAll(/\[asset:(\w+)\]/g))
    .map((x) => x[1])
    .slice(0, 3);
  const ids = idMatches.length ? idMatches : ["ast_0001", "ast_0042", "ast_0073"];

  if (/biggest risk|top risk|highest risk|worst|critical/.test(m)) {
    return `Your highest-impact exposures right now are concentrated in a small handful of internet-facing assets:

- **[asset:${ids[0]}]** — public-facing TLS endpoint still using RSA-family keys.
- **[asset:${ids[1]}]** — code-signing certificate protecting product releases.
- **[asset:${ids[2]}]** — KMS master key wrapping Restricted-classification data.

The fastest score reduction comes from pivoting **new TLS issuance to hybrid X25519 + ML-KEM-768** at every renewal. That single policy decision retires ~30% of your quantum-vulnerable surface within 12 months at zero rotation overhead.`;
  }

  if (/90.?day|90 day|next quarter|short.?term/.test(m)) {
    return `A pragmatic 90-day plan:

1. **Week 1–2 — Policy.** Default new TLS issuance to hybrid X25519 + ML-KEM-768. Publish the standard operating procedure.
2. **Week 3–6 — Pilot.** Stand up one internet-facing service end-to-end on the hybrid profile. Validate client coverage with telemetry.
3. **Week 7–10 — Code-signing.** Bootstrap a parallel ML-DSA-65 code-signing chain and dual-sign one production release.
4. **Week 11–12 — Roots.** Initialise a SLH-DSA-128s shadow root and plan cross-signing logistics.

Asset references: [asset:${ids[0]}], [asset:${ids[1]}].`;
  }

  if (/ml.?kem|ml.?dsa|slh|pqc|kyber|dilithium|standard/.test(m)) {
    return `NIST finalised three PQC standards in **August 2024**:

- **FIPS 203 · ML-KEM** (formerly *CRYSTALS-Kyber*) — module-lattice **key encapsulation**, replacing RSA-KEM and ECDH.
- **FIPS 204 · ML-DSA** (formerly *CRYSTALS-Dilithium*) — module-lattice **digital signatures**, replacing RSA and ECDSA.
- **FIPS 205 · SLH-DSA** — stateless **hash-based signatures**, ideal for long-lived roots of trust where conservative cryptographic assumptions matter most.

The recommended defaults are **ML-KEM-768** for KEM and **ML-DSA-65** for signatures. Use **ML-KEM-1024** / **ML-DSA-87** for the highest-assurance contexts, and **SLH-DSA-128s** for roots that must outlive the lattice-cryptanalysis horizon.`;
  }

  if (/hndl|harvest/.test(m)) {
    return `**Harvest-now, decrypt-later (HNDL)** is the practice of capturing encrypted traffic today, with the intent of decrypting it once a cryptographically relevant quantum computer (CRQC) exists. Three traits of your inventory amplify HNDL risk:

- **Internet exposure** — every captured handshake on the public internet is a forever-asset for an adversary.
- **Long-lived data classification** — Restricted and Confidential data tends to be sensitive for a decade or more.
- **Classical KEM/key-exchange algorithms** — RSA, DH, ECDH all collapse under Shor's algorithm.

Look at the cells in the HNDL heatmap labelled *Restricted × Internet* — those are your direct hits. [asset:${ids[0]}] is a clean example.`;
  }

  if (/who owns|owner|team responsible/.test(m)) {
    return `Ownership in your inventory clusters around five teams that hold the bulk of vulnerable assets: Platform Security, Identity & Access, Cloud Infrastructure, Application Security, and DevSecOps. To route a migration ticket, drill into any asset (e.g., [asset:${ids[0]}]) and check the *Team owner* field in the overview tab.`;
  }

  if (/report|brief|executive/.test(m)) {
    return `I can write a one-page executive briefing tailored to your live inventory. Open the **Executive Report** modal from the topbar (or press ⌘K → *Generate report*) and I'll stream a board-ready document with snapshot metrics, themed exposures, a 90-day plan, and CNSA 2.0 alignment.`;
  }

  return `I can help with discovery, classification, migration planning, and reporting across your cryptographic estate. A few useful starting points:

- *"What are my biggest quantum risks right now?"*
- *"Build me a 90-day plan."*
- *"Explain HNDL for our top exposures."*
- *"Generate an executive report."*

I'll ground every answer in your live inventory and cite assets with clickable links like [asset:${ids[0]}].`;
}
