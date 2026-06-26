// Post-Quantum Cryptography reference data
// Sourced from NIST FIPS 203/204/205 (Aug 2024) and CNSA 2.0 guidance.

export type QuantumThreat = "shor" | "grover" | "safe";
export type AlgoFamily =
  | "RSA"
  | "ECC"
  | "DH"
  | "DSA"
  | "AES"
  | "SHA"
  | "PQC-KEM"
  | "PQC-Signature"
  | "PQC-Hash";

export type Urgency = "critical" | "high" | "medium" | "low" | "none";

export interface AlgorithmSpec {
  id: string;
  display: string;
  family: AlgoFamily;
  kind: "kem" | "signature" | "symmetric" | "hash";
  quantumThreat: QuantumThreat;
  urgency: Urgency;
  /** 0-40 risk contribution */
  riskWeight: number;
  /** PQC replacement guidance */
  replaceWith?: string;
  notes: string;
  postQuantum?: boolean;
}

export const ALGORITHMS: Record<string, AlgorithmSpec> = {
  // ── Classical (vulnerable) ───────────────────────────────────
  "RSA-2048": {
    id: "RSA-2048",
    display: "RSA-2048",
    family: "RSA",
    kind: "kem",
    quantumThreat: "shor",
    urgency: "critical",
    riskWeight: 40,
    replaceWith: "ML-KEM-768",
    notes:
      "Broken in polynomial time by Shor's algorithm on a CRQC. Most prevalent quantum-vulnerable algorithm in enterprise.",
  },
  "RSA-3072": {
    id: "RSA-3072",
    display: "RSA-3072",
    family: "RSA",
    kind: "kem",
    quantumThreat: "shor",
    urgency: "high",
    riskWeight: 35,
    replaceWith: "ML-KEM-768",
    notes: "Larger key size delays classical attacks but offers no protection against Shor.",
  },
  "RSA-4096": {
    id: "RSA-4096",
    family: "RSA",
    display: "RSA-4096",
    kind: "kem",
    quantumThreat: "shor",
    urgency: "high",
    riskWeight: 32,
    replaceWith: "ML-KEM-1024",
    notes: "Common in long-lived CA roots — primary HNDL target despite key size.",
  },
  "ECDSA-P256": {
    id: "ECDSA-P256",
    display: "ECDSA P-256",
    family: "ECC",
    kind: "signature",
    quantumThreat: "shor",
    urgency: "critical",
    riskWeight: 40,
    replaceWith: "ML-DSA-65",
    notes:
      "Dominant in TLS 1.3 and modern JWT. Elliptic curve discrete log also collapses under Shor.",
  },
  "ECDSA-P384": {
    id: "ECDSA-P384",
    display: "ECDSA P-384",
    family: "ECC",
    kind: "signature",
    quantumThreat: "shor",
    urgency: "high",
    riskWeight: 36,
    replaceWith: "ML-DSA-87",
    notes: "Larger curve, same quantum vulnerability class.",
  },
  "ECDH-P256": {
    id: "ECDH-P256",
    display: "ECDH P-256",
    family: "ECC",
    kind: "kem",
    quantumThreat: "shor",
    urgency: "critical",
    riskWeight: 40,
    replaceWith: "ML-KEM-768",
    notes: "Key exchange — protect via hybrid (X25519 + ML-KEM) immediately for HNDL defense.",
  },
  "DH-2048": {
    id: "DH-2048",
    display: "DH-2048",
    family: "DH",
    kind: "kem",
    quantumThreat: "shor",
    urgency: "critical",
    riskWeight: 40,
    replaceWith: "ML-KEM-768",
    notes: "Legacy in IPsec/IKE and old TLS. Discrete log breaks under Shor.",
  },
  "DSA-2048": {
    id: "DSA-2048",
    display: "DSA-2048",
    family: "DSA",
    kind: "signature",
    quantumThreat: "shor",
    urgency: "high",
    riskWeight: 38,
    replaceWith: "ML-DSA-65",
    notes: "Largely deprecated, but still found in legacy signing infrastructure.",
  },

  // ── Symmetric (mostly safe) ─────────────────────────────────
  "AES-128": {
    id: "AES-128",
    display: "AES-128",
    family: "AES",
    kind: "symmetric",
    quantumThreat: "grover",
    urgency: "medium",
    riskWeight: 20,
    replaceWith: "AES-256",
    notes: "Grover halves effective security to 64-bit. Migrate to AES-256 for long-lived data.",
  },
  "AES-256": {
    id: "AES-256",
    display: "AES-256",
    family: "AES",
    kind: "symmetric",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes:
      "Quantum-safe: Grover's quadratic speedup leaves ~128-bit effective security, considered adequate.",
    postQuantum: false,
  },
  "SHA-256": {
    id: "SHA-256",
    display: "SHA-256",
    family: "SHA",
    kind: "hash",
    quantumThreat: "grover",
    urgency: "low",
    riskWeight: 10,
    notes: "Acceptable; SHA-3 / SHA-384 preferred for new high-assurance designs.",
  },
  "SHA-384": {
    id: "SHA-384",
    display: "SHA-384",
    family: "SHA",
    kind: "hash",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes: "Quantum-safe collision resistance.",
  },

  // ── Post-Quantum (NIST FIPS 203/204/205) ─────────────────────
  "ML-KEM-512": {
    id: "ML-KEM-512",
    display: "ML-KEM-512",
    family: "PQC-KEM",
    kind: "kem",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes: "FIPS 203 — Module-Lattice KEM. Category 1 security (≈ AES-128).",
    postQuantum: true,
  },
  "ML-KEM-768": {
    id: "ML-KEM-768",
    display: "ML-KEM-768",
    family: "PQC-KEM",
    kind: "kem",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes:
      "FIPS 203 — Module-Lattice KEM. Recommended default. Formerly CRYSTALS-Kyber.",
    postQuantum: true,
  },
  "ML-KEM-1024": {
    id: "ML-KEM-1024",
    display: "ML-KEM-1024",
    family: "PQC-KEM",
    kind: "kem",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes: "FIPS 203 — Category 5 security (≈ AES-256). For highest assurance.",
    postQuantum: true,
  },
  "ML-DSA-44": {
    id: "ML-DSA-44",
    display: "ML-DSA-44",
    family: "PQC-Signature",
    kind: "signature",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes: "FIPS 204 — Module-Lattice Digital Signature. Category 2.",
    postQuantum: true,
  },
  "ML-DSA-65": {
    id: "ML-DSA-65",
    display: "ML-DSA-65",
    family: "PQC-Signature",
    kind: "signature",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes:
      "FIPS 204 — Recommended default signature. Formerly CRYSTALS-Dilithium.",
    postQuantum: true,
  },
  "ML-DSA-87": {
    id: "ML-DSA-87",
    display: "ML-DSA-87",
    family: "PQC-Signature",
    kind: "signature",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes: "FIPS 204 — Highest assurance, category 5.",
    postQuantum: true,
  },
  "SLH-DSA-128s": {
    id: "SLH-DSA-128s",
    display: "SLH-DSA-128s",
    family: "PQC-Signature",
    kind: "signature",
    quantumThreat: "safe",
    urgency: "none",
    riskWeight: 0,
    notes:
      "FIPS 205 — Stateless Hash-Based Signature. Conservative choice for long-term roots of trust.",
    postQuantum: true,
  },
};

export const ALGO_LIST = Object.values(ALGORITHMS);

export function isPQC(algId: string) {
  const a = ALGORITHMS[algId];
  return !!a?.postQuantum;
}

export function getAlgo(id: string): AlgorithmSpec | undefined {
  return ALGORITHMS[id];
}

export function suggestReplacement(algId: string): string {
  return ALGORITHMS[algId]?.replaceWith ?? "ML-KEM-768";
}

export const ASSET_TYPES = [
  "TLS Certificate",
  "Code-Signing Certificate",
  "SSH Key",
  "KMS Master Key",
  "JWT Signing Key",
  "S/MIME Certificate",
  "VPN/IPsec",
  "CA Root",
  "CA Intermediate",
] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export const ENVIRONMENTS = ["production", "staging", "development"] as const;
export type Environment = (typeof ENVIRONMENTS)[number];

export const DATA_CLASSIFICATIONS = [
  "Public",
  "Internal",
  "Confidential",
  "Restricted",
] as const;
export type DataClassification = (typeof DATA_CLASSIFICATIONS)[number];

export const EXPOSURES = ["internet", "internal", "airgapped"] as const;
export type Exposure = (typeof EXPOSURES)[number];

/**
 * Compact reference cheat-sheet for AI prompts — kept readable for the LLM.
 */
export const PQC_CHEATSHEET = `
NIST POST-QUANTUM STANDARDS (Aug 2024):
- FIPS 203 / ML-KEM (formerly CRYSTALS-Kyber): key encapsulation, replaces RSA-KEM and ECDH.
- FIPS 204 / ML-DSA (formerly CRYSTALS-Dilithium): primary digital signature, replaces RSA & ECDSA.
- FIPS 205 / SLH-DSA: stateless hash-based signature, for long-lived roots of trust.

QUANTUM THREAT MODEL:
- Shor's algorithm: breaks RSA, ECC, ECDSA, ECDH, DH, DSA in polynomial time on a CRQC.
- Grover's algorithm: only quadratic speedup on symmetric search. AES-256 and SHA-384 remain safe; AES-128 is borderline.
- HNDL (Harvest Now, Decrypt Later): adversaries can record encrypted traffic today and decrypt once CRQC exists. Long-lived secrets (10+ years) must be migrated first.

PRIORITY ORDER (typical):
1) Internet-exposed TLS with long-lived secrets (HNDL)
2) Root and intermediate CAs (very long validity)
3) Code-signing infrastructure
4) Key-management / KMS root keys
5) VPN/IPsec key exchange
6) JWT, S/MIME, SSH

MIGRATION TARGETS:
- RSA-2048 / RSA-3072 / ECDSA-P256 → ML-KEM-768 (KEM) + ML-DSA-65 (sig)
- RSA-4096 / ECDSA-P384 → ML-KEM-1024 + ML-DSA-87
- High-assurance roots → SLH-DSA-128s
- Symmetric: AES-128 → AES-256; SHA-256 → SHA-384

HYBRID DEPLOYMENT: TLS 1.3 with X25519+ML-KEM-768 hybrid (CNSA 2.0 transition mode) is the recommended first step.
`.trim();
