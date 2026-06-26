import {
  ALGORITHMS,
  isPQC,
  suggestReplacement,
  type AssetType,
  type DataClassification,
  type Environment,
  type Exposure,
} from "@/data/algorithms";
import { daysUntil } from "@/lib/utils";

export type RiskLevel = "Critical" | "High" | "Medium" | "Low" | "Safe";

export const RISK_LEVELS: RiskLevel[] = [
  "Critical",
  "High",
  "Medium",
  "Low",
  "Safe",
];

export const RISK_COLOR: Record<RiskLevel, string> = {
  Critical: "#F43F5E",
  High: "#F97316",
  Medium: "#EAB308",
  Low: "#22C55E",
  Safe: "#06B6D4",
};

/** Tailwind classes per risk level for badges */
export const RISK_BADGE: Record<RiskLevel, string> = {
  Critical:
    "bg-risk-critical/15 text-risk-critical border-risk-critical/40 shadow-glow-critical",
  High: "bg-risk-high/15 text-risk-high border-risk-high/40",
  Medium: "bg-risk-medium/15 text-risk-medium border-risk-medium/40",
  Low: "bg-risk-low/15 text-risk-low border-risk-low/40",
  Safe: "bg-risk-safe/15 text-risk-safe border-risk-safe/40",
};

export interface CryptoAsset {
  id: string;
  type: AssetType;
  subjectCN: string;
  issuer: string;
  keyAlgorithm: string;
  keySize: number;
  signatureAlgorithm: string;
  issuedAt: string; // ISO
  expiresAt: string; // ISO
  fingerprint: string;
  san: string[];
  usage: string[];
  location: string;
  team: string;
  owner: string;
  environment: Environment;
  exposure: Exposure;
  dataClassification: DataClassification;
  lastAudit: string;
  // Derived (computed)
  risk: RiskComputation;
}

export interface RiskFactor {
  label: string;
  points: number;
  detail: string;
}

export interface RiskComputation {
  score: number; // 0-100
  level: RiskLevel;
  factors: RiskFactor[];
  recommendation: string;
  targetAlgorithm: string;
  isPostQuantum: boolean;
}

/** Composite risk model (max 100):
 *  - Algorithm quantum vulnerability: 0-40
 *  - Key size adequacy:               0-20
 *  - Data classification sensitivity: 0-15
 *  - Expiry window (urgency):         0-15
 *  - Exposure / attack surface:       0-10
 */
export function computeAssetRisk(
  a: Omit<CryptoAsset, "risk" | "id"> & { id?: string }
): RiskComputation {
  const algo = ALGORITHMS[a.keyAlgorithm];
  const factors: RiskFactor[] = [];

  // 1) Algorithm quantum vulnerability
  let algoPts = 0;
  if (!algo) {
    algoPts = 30;
    factors.push({
      label: "Unknown algorithm",
      points: algoPts,
      detail: "Algorithm not recognized — defaulting to high risk.",
    });
  } else if (algo.postQuantum) {
    algoPts = 0;
    factors.push({
      label: `${algo.display} is post-quantum`,
      points: 0,
      detail: `NIST-standardized PQC algorithm (${algo.family}).`,
    });
  } else if (algo.quantumThreat === "shor") {
    algoPts = algo.riskWeight;
    factors.push({
      label: `${algo.display} vulnerable to Shor's algorithm`,
      points: algoPts,
      detail:
        "A cryptographically relevant quantum computer would break this algorithm in polynomial time.",
    });
  } else if (algo.quantumThreat === "grover") {
    algoPts = Math.min(algo.riskWeight, 20);
    factors.push({
      label: `${algo.display} weakened by Grover's algorithm`,
      points: algoPts,
      detail:
        "Quadratic quantum speedup halves effective security; safe for now but consider upgrade.",
    });
  }

  // 2) Key size adequacy
  let sizePts = 0;
  const k = a.keySize;
  if (algo?.family === "RSA" && k < 2048) sizePts = 20;
  else if (algo?.family === "RSA" && k < 3072) sizePts = 10;
  else if (algo?.family === "ECC" && k < 256) sizePts = 20;
  else if (algo?.family === "DH" && k < 2048) sizePts = 18;
  else if (algo?.family === "AES" && k < 256) sizePts = 8;
  if (sizePts > 0) {
    factors.push({
      label: `Key size ${k} below modern guidance`,
      points: sizePts,
      detail: "Smaller keys reduce both classical and post-quantum security margins.",
    });
  }

  // 3) Data classification
  const classMap: Record<DataClassification, number> = {
    Restricted: 15,
    Confidential: 12,
    Internal: 6,
    Public: 0,
  };
  const classPts = classMap[a.dataClassification];
  if (classPts > 0) {
    factors.push({
      label: `${a.dataClassification} data`,
      points: classPts,
      detail: "Long-lived sensitive data is a primary target for harvest-now-decrypt-later attacks.",
    });
  }

  // 4) Expiry urgency
  const dRemain = daysUntil(a.expiresAt);
  let expPts = 0;
  let expDetail = "";
  if (dRemain < 0) {
    expPts = 15;
    expDetail = "Asset is past its expiration — must be rotated immediately.";
  } else if (dRemain < 90) {
    expPts = 14;
    expDetail = `Expires in ${dRemain} days — rotate to PQC now, not later.`;
  } else if (dRemain < 365) {
    expPts = 10;
    expDetail = `Expires within the year — next rotation is the migration opportunity.`;
  } else if (dRemain < 365 * 2) {
    expPts = 6;
    expDetail = "Expires within 2 years — plan migration for next rotation.";
  } else if (dRemain < 365 * 5) {
    expPts = 3;
    expDetail = "Multi-year validity — long migration window.";
  }
  if (expPts > 0) {
    factors.push({
      label: "Expiry window",
      points: expPts,
      detail: expDetail,
    });
  }

  // 5) Exposure
  const exposureMap: Record<Exposure, number> = {
    internet: 10,
    internal: 4,
    airgapped: 0,
  };
  const expoPts = exposureMap[a.exposure];
  if (expoPts > 0) {
    factors.push({
      label:
        a.exposure === "internet"
          ? "Internet-exposed"
          : a.exposure === "internal"
            ? "Internal network exposure"
            : "Air-gapped",
      points: expoPts,
      detail:
        a.exposure === "internet"
          ? "Directly reachable from the public internet — broadest attack surface."
          : "Reachable from internal networks but not the public internet.",
    });
  }

  const score = Math.min(100, algoPts + sizePts + classPts + expPts + expoPts);
  const level = scoreToLevel(score);
  const isPq = !!algo?.postQuantum;
  const target = isPq ? a.keyAlgorithm : suggestReplacement(a.keyAlgorithm);

  return {
    score,
    level,
    factors,
    recommendation: recommendationFor(level, a, target),
    targetAlgorithm: target,
    isPostQuantum: isPq,
  };
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 81) return "Critical";
  if (score >= 61) return "High";
  if (score >= 41) return "Medium";
  if (score >= 21) return "Low";
  return "Safe";
}

function recommendationFor(
  level: RiskLevel,
  a: { type: AssetType; keyAlgorithm: string },
  target: string
) {
  if (isPQC(a.keyAlgorithm)) return "Already post-quantum. Continue monitoring.";
  switch (level) {
    case "Critical":
      return `Migrate to ${target} within 6 months. Deploy hybrid mode immediately to mitigate harvest-now-decrypt-later risk.`;
    case "High":
      return `Plan migration to ${target} within 12 months and adopt hybrid key exchange at next rotation.`;
    case "Medium":
      return `Schedule migration to ${target} within 24 months. Inventory dependent systems first.`;
    case "Low":
      return `Monitor and migrate to ${target} as part of normal rotation cadence (≤36 months).`;
    case "Safe":
    default:
      return "No urgent action. Maintain awareness of NIST PQC updates.";
  }
}

// ── Quantum Readiness Score (tenant level) ────────────────────────
export interface QRSDimension {
  id: string;
  label: string;
  score: number; // 0-25
  detail: string;
}

export interface QuantumReadiness {
  score: number; // 0-100
  status: "Vulnerable" | "At Risk" | "On Track" | "Quantum Ready";
  dimensions: QRSDimension[];
}

export function computeTenantQRS(assets: CryptoAsset[]): QuantumReadiness {
  const total = Math.max(1, assets.length);
  const pqCount = assets.filter((a) => a.risk.isPostQuantum).length;
  const hybridCount = assets.filter(
    (a) => a.usage.includes("hybrid") || a.signatureAlgorithm.includes("Hybrid")
  ).length;
  const pqPct = pqCount / total;
  const hybridPct = hybridCount / total;

  // 1) Algorithm Compliance
  const algoScore = Math.min(
    25,
    Math.round(pqPct * 25 + hybridPct * 12 * (1 - pqPct))
  );

  // 2) Key Management Readiness — proxy: PQC KMS keys present
  const kmsAssets = assets.filter((a) => a.type === "KMS Master Key");
  const kmsPq = kmsAssets.filter((a) => a.risk.isPostQuantum).length;
  const kmsScore = kmsAssets.length
    ? Math.min(25, Math.round((kmsPq / kmsAssets.length) * 25 + 4))
    : 8;

  // 3) Inventory Maturity — proxy: % assets with full metadata (always 100% in mock, so ~22)
  const fullMeta = assets.filter(
    (a) => a.fingerprint && a.san.length >= 0 && a.lastAudit
  ).length;
  const inventoryScore = Math.min(25, Math.round((fullMeta / total) * 22 + 3));

  // 4) Migration Planning — proxy: count of imminent-expiry assets recognised
  const criticalCount = assets.filter((a) => a.risk.level === "Critical").length;
  const planScore = Math.max(
    4,
    Math.min(25, Math.round(20 - (criticalCount / total) * 25 + 8))
  );

  const score = algoScore + kmsScore + inventoryScore + planScore;

  return {
    score,
    status: statusFor(score),
    dimensions: [
      {
        id: "algo",
        label: "Algorithm Compliance",
        score: algoScore,
        detail: `${(pqPct * 100).toFixed(0)}% of assets use NIST-standardized PQC.`,
      },
      {
        id: "kms",
        label: "Key Management Readiness",
        score: kmsScore,
        detail:
          kmsAssets.length === 0
            ? "No KMS keys inventoried."
            : `${kmsPq} of ${kmsAssets.length} KMS master keys are post-quantum.`,
      },
      {
        id: "inventory",
        label: "Inventory Maturity",
        score: inventoryScore,
        detail: `Full metadata captured for ${fullMeta} of ${total} assets.`,
      },
      {
        id: "plan",
        label: "Migration Planning",
        score: planScore,
        detail: `${criticalCount} assets are in the Critical band — roadmap coverage in progress.`,
      },
    ],
  };
}

function statusFor(score: number): QuantumReadiness["status"] {
  if (score >= 80) return "Quantum Ready";
  if (score >= 50) return "On Track";
  if (score >= 30) return "At Risk";
  return "Vulnerable";
}
