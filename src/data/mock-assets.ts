import seedrandom from "seedrandom";
import {
  ALGORITHMS,
  ASSET_TYPES,
  ENVIRONMENTS,
  DATA_CLASSIFICATIONS,
  type AssetType,
  type Environment,
  type Exposure,
  type DataClassification,
} from "@/data/algorithms";
import {
  computeAssetRisk,
  type CryptoAsset,
} from "@/lib/risk-engine";

const SEED = "cryptoatlas-demo-2026";

// ── Sampling helpers ─────────────────────────────────────────────
type Rng = () => number;
function makeRng(seed: string): Rng {
  return seedrandom(seed) as unknown as Rng;
}

function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}
function weighted<T>(rng: Rng, items: ReadonlyArray<[T, number]>): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [v, w] of items) {
    if ((r -= w) <= 0) return v;
  }
  return items[items.length - 1]![0];
}
function rint(rng: Rng, min: number, max: number) {
  return Math.floor(rng() * (max - min + 1)) + min;
}
function isoOffsetDays(days: number, base = new Date()) {
  const d = new Date(base.getTime() + days * 86_400_000);
  return d.toISOString();
}
function hex(rng: Rng, n: number) {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(rng() * 16).toString(16);
  return s;
}
function fingerprint(rng: Rng) {
  const raw = hex(rng, 64);
  return raw.match(/.{1,2}/g)!.join(":").toUpperCase();
}

// ── Domain catalogs ──────────────────────────────────────────────
const TEAMS = [
  { name: "Platform Security", owner: "Aarav Sharma" },
  { name: "Identity & Access", owner: "Priya Iyer" },
  { name: "Cloud Infrastructure", owner: "Diego Hernandez" },
  { name: "Application Security", owner: "Mei Tanaka" },
  { name: "Data Engineering", owner: "Lukas Müller" },
  { name: "DevSecOps", owner: "Sofia Romano" },
  { name: "Network Operations", owner: "Olu Adeyemi" },
  { name: "Customer Trust", owner: "Hannah Kowalski" },
  { name: "Compliance", owner: "Yuki Hashimoto" },
  { name: "Edge & CDN", owner: "Marcus Bennett" },
];

const ISSUERS = [
  "DigiCert Global Root G2",
  "Microsoft RSA TLS CA 02",
  "Let's Encrypt R3",
  "Sectigo RSA Domain Validation",
  "GlobalSign Atlas R3 DV",
  "Entrust Code Signing CA - OVCS2",
  "Internal CA — Contoso Root",
  "Internal CA — Contoso Intermediate",
  "Internal CA — Quantum Pilot",
  "AWS KMS",
  "Azure Key Vault HSM",
  "GCP Cloud KMS",
];

const SERVICE_NAMES = [
  "api",
  "auth",
  "payments",
  "checkout",
  "billing",
  "search",
  "ml-ranker",
  "graph",
  "telemetry",
  "logs",
  "events",
  "identity",
  "ingest",
  "edge",
  "media",
  "feed",
  "users",
  "admin",
  "internal",
  "metrics",
  "vault",
  "build",
  "release",
  "cdn",
];
const TLDS = ["com", "io", "net", "ai", "cloud"];
const ORG = "contoso";

const VPN_SITES = [
  "hq-london",
  "hq-redmond",
  "dc-east-prod",
  "dc-west-prod",
  "asia-singapore",
  "eu-frankfurt",
  "us-virginia",
  "dr-site-arizona",
  "field-mobile",
];

const SAN_EXTRAS = [
  "metrics",
  "internal",
  "api",
  "status",
  "admin",
  "config",
  "test",
  "preview",
];

// ── Algorithm distribution by asset type ─────────────────────────
const ALG_DIST: Record<AssetType, ReadonlyArray<[string, number]>> = {
  "TLS Certificate": [
    ["RSA-2048", 0.45],
    ["ECDSA-P256", 0.32],
    ["RSA-3072", 0.08],
    ["ECDSA-P384", 0.07],
    ["RSA-4096", 0.04],
    ["ML-KEM-768", 0.04],
  ],
  "Code-Signing Certificate": [
    ["RSA-4096", 0.5],
    ["RSA-3072", 0.2],
    ["ECDSA-P384", 0.15],
    ["ML-DSA-65", 0.1],
    ["SLH-DSA-128s", 0.05],
  ],
  "SSH Key": [
    ["RSA-2048", 0.5],
    ["ECDSA-P256", 0.3],
    ["ECDSA-P384", 0.12],
    ["RSA-3072", 0.08],
  ],
  "KMS Master Key": [
    ["AES-256", 0.55],
    ["RSA-2048", 0.18],
    ["RSA-4096", 0.12],
    ["ECDSA-P256", 0.08],
    ["ML-KEM-1024", 0.07],
  ],
  "JWT Signing Key": [
    ["ECDSA-P256", 0.45],
    ["RSA-2048", 0.4],
    ["ML-DSA-65", 0.08],
    ["ECDSA-P384", 0.07],
  ],
  "S/MIME Certificate": [
    ["RSA-2048", 0.65],
    ["RSA-3072", 0.2],
    ["ECDSA-P256", 0.15],
  ],
  "VPN/IPsec": [
    ["DH-2048", 0.45],
    ["RSA-2048", 0.3],
    ["ECDH-P256", 0.2],
    ["ECDSA-P256", 0.05],
  ],
  "CA Root": [
    ["RSA-4096", 0.7],
    ["ECDSA-P384", 0.2],
    ["SLH-DSA-128s", 0.1],
  ],
  "CA Intermediate": [
    ["RSA-4096", 0.45],
    ["RSA-3072", 0.25],
    ["ECDSA-P384", 0.2],
    ["ML-DSA-87", 0.1],
  ],
};

// Number of each asset type to generate (sums to 250)
const TYPE_COUNTS: Record<AssetType, number> = {
  "TLS Certificate": 92,
  "Code-Signing Certificate": 28,
  "SSH Key": 42,
  "KMS Master Key": 24,
  "JWT Signing Key": 22,
  "S/MIME Certificate": 14,
  "VPN/IPsec": 16,
  "CA Root": 4,
  "CA Intermediate": 8,
};

// ── Per-asset-type helpers ───────────────────────────────────────
function makeCN(rng: Rng, type: AssetType): { cn: string; san: string[]; location: string } {
  switch (type) {
    case "TLS Certificate": {
      const svc = pick(rng, SERVICE_NAMES);
      const tld = pick(rng, TLDS);
      const cn = rng() < 0.25 ? `*.${svc}.${ORG}.${tld}` : `${svc}.${ORG}.${tld}`;
      const sanCount = rint(rng, 0, 3);
      const san = Array.from({ length: sanCount }, () => {
        const s = pick(rng, SAN_EXTRAS);
        return `${s}.${svc}.${ORG}.${tld}`;
      });
      return { cn, san, location: `Service: ${svc}` };
    }
    case "Code-Signing Certificate": {
      const product = pick(rng, [
        "ContosoOS",
        "Atlas Agent",
        "Edge Toolkit",
        "Forge CLI",
        "Quantum SDK",
        "Sentinel Driver",
        "Vault Daemon",
      ]);
      return {
        cn: `${product} Code Signing`,
        san: [],
        location: `Product: ${product}`,
      };
    }
    case "SSH Key": {
      const host = `${pick(rng, ["bastion", "deploy", "ci", "release", "ops", "git", "k8s"])}-${rint(rng, 1, 48)
        .toString()
        .padStart(2, "0")}`;
      const user = pick(rng, ["root", "ubuntu", "ec2-user", "deploy", "svc-ci", "ops"]);
      return { cn: `${user}@${host}.${ORG}.internal`, san: [], location: `Host: ${host}` };
    }
    case "KMS Master Key": {
      const purpose = pick(rng, [
        "db-tde",
        "object-storage",
        "ebs-volume",
        "secrets-app",
        "kafka-topic",
        "backup-vault",
        "ml-features",
      ]);
      const region = pick(rng, ["us-east-1", "eu-west-2", "ap-south-1", "westus2", "centralus"]);
      return {
        cn: `kms-${purpose}-${region}`,
        san: [],
        location: `Region: ${region}`,
      };
    }
    case "JWT Signing Key": {
      const realm = pick(rng, ["customer-api", "internal-api", "partner-api", "mobile-app", "admin-console"]);
      return { cn: `jwt-${realm}`, san: [], location: `Issuer: ${realm}` };
    }
    case "S/MIME Certificate": {
      const first = pick(rng, ["alex", "rachel", "kenji", "olivia", "diego", "amira", "ravi", "ingrid"]);
      const last = pick(rng, ["chen", "patel", "garcia", "khan", "novak", "okafor", "fischer", "rossi"]);
      return {
        cn: `${first}.${last}@${ORG}.com`,
        san: [`${first}.${last}@${ORG}.com`],
        location: "Email gateway",
      };
    }
    case "VPN/IPsec": {
      const site = pick(rng, VPN_SITES);
      return { cn: `ipsec-${site}`, san: [], location: `Site: ${site}` };
    }
    case "CA Root": {
      const era = pick(rng, ["2014", "2017", "2019", "2023"]);
      return { cn: `Contoso Root CA ${era}`, san: [], location: "Trust anchor" };
    }
    case "CA Intermediate": {
      const region = pick(rng, ["EU", "Americas", "APAC", "Federal"]);
      return {
        cn: `Contoso Issuing CA — ${region}`,
        san: [],
        location: `Region: ${region}`,
      };
    }
  }
}

function sigAlgFor(keyAlg: string, rng: Rng): string {
  const a = ALGORITHMS[keyAlg];
  if (!a) return "sha256WithRSAEncryption";
  if (a.family === "RSA") return rng() < 0.85 ? "sha256WithRSAEncryption" : "sha384WithRSAEncryption";
  if (a.family === "ECC") return a.id.includes("384") ? "ecdsa-with-SHA384" : "ecdsa-with-SHA256";
  if (a.family === "DH") return "dh-with-SHA256";
  if (a.family === "PQC-KEM") return "ML-KEM (kem)";
  if (a.family === "PQC-Signature") return `${a.id}`;
  if (a.family === "AES") return "AES-GCM-256";
  if (a.family === "SHA") return a.id;
  return "sha256WithRSAEncryption";
}

function issuerFor(type: AssetType, keyAlg: string, rng: Rng): string {
  if (type === "CA Root") return ISSUERS.find((i) => i.includes("Quantum"))!; // self-issued
  if (type === "CA Intermediate") return "Contoso Root CA 2017";
  if (type === "KMS Master Key") return pick(rng, ["AWS KMS", "Azure Key Vault HSM", "GCP Cloud KMS"]);
  if (type === "SSH Key") return "(self-signed)";
  if (type === "JWT Signing Key") return "Internal — Auth Service";
  if (type === "VPN/IPsec") return "Internal CA — Contoso Intermediate";
  if (type === "Code-Signing Certificate")
    return pick(rng, [
      "Entrust Code Signing CA - OVCS2",
      "Internal CA — Contoso Intermediate",
      "DigiCert Trusted G4 Code Signing RSA4096 SHA384 2021 CA1",
    ]);
  if (ALGORITHMS[keyAlg]?.postQuantum) return "Internal CA — Quantum Pilot";
  return pick(rng, ISSUERS.slice(0, 6));
}

function envFor(rng: Rng, type: AssetType): { env: Environment; exposure: Exposure; classification: DataClassification } {
  const env: Environment = weighted(rng, [
    ["production", 0.62],
    ["staging", 0.22],
    ["development", 0.16],
  ] as const);

  let exposure: Exposure;
  if (type === "VPN/IPsec" || type === "CA Root") exposure = weighted(rng, [["internal", 0.65], ["airgapped", 0.35]] as const);
  else if (type === "SSH Key" || type === "KMS Master Key" || type === "JWT Signing Key")
    exposure = weighted(rng, [["internal", 0.75], ["internet", 0.2], ["airgapped", 0.05]] as const);
  else if (type === "TLS Certificate" || type === "CA Intermediate")
    exposure = weighted(rng, [["internet", 0.65], ["internal", 0.32], ["airgapped", 0.03]] as const);
  else exposure = weighted(rng, [["internal", 0.7], ["internet", 0.25], ["airgapped", 0.05]] as const);

  const classification: DataClassification = weighted(rng, [
    ["Restricted", env === "production" && (type === "CA Root" || type === "KMS Master Key") ? 0.7 : 0.15],
    ["Confidential", 0.45],
    ["Internal", 0.3],
    ["Public", 0.1],
  ] as const);

  return { env, exposure, classification };
}

function expiryFor(rng: Rng, type: AssetType): { issuedAt: string; expiresAt: string } {
  // Days ago issued, validity in days
  const issuedDaysAgo = rint(rng, 15, 700);
  let validity = 397; // typical 13 months for TLS
  if (type === "Code-Signing Certificate") validity = rint(rng, 365, 365 * 3);
  else if (type === "S/MIME Certificate") validity = rint(rng, 365, 365 * 2);
  else if (type === "KMS Master Key") validity = rint(rng, 365, 365 * 5);
  else if (type === "JWT Signing Key") validity = rint(rng, 90, 365);
  else if (type === "SSH Key") validity = rint(rng, 365, 365 * 4);
  else if (type === "VPN/IPsec") validity = rint(rng, 365, 365 * 3);
  else if (type === "CA Root") validity = rint(rng, 365 * 10, 365 * 25);
  else if (type === "CA Intermediate") validity = rint(rng, 365 * 5, 365 * 10);

  // Skew ~18% to be already-near-expiry for demo drama
  const skewNear = rng() < 0.18;
  const issuedAt = isoOffsetDays(-issuedDaysAgo);
  let expiresAt: string;
  if (skewNear) {
    expiresAt = isoOffsetDays(rint(rng, -10, 80));
  } else {
    expiresAt = isoOffsetDays(-issuedDaysAgo + validity);
  }
  return { issuedAt, expiresAt };
}

// ── Main generator ───────────────────────────────────────────────
export function generateAssets(seed = SEED): CryptoAsset[] {
  const rng = makeRng(seed);
  const assets: CryptoAsset[] = [];
  let n = 0;

  for (const type of ASSET_TYPES) {
    const count = TYPE_COUNTS[type];
    for (let i = 0; i < count; i++) {
      const team = pick(rng, TEAMS);
      const { cn, san, location } = makeCN(rng, type);
      const keyAlgorithm = weighted(rng, ALG_DIST[type]);
      const algoSpec = ALGORITHMS[keyAlgorithm]!;
      const keySize = inferKeySize(keyAlgorithm, rng);
      const { env, exposure, classification } = envFor(rng, type);
      const { issuedAt, expiresAt } = expiryFor(rng, type);
      const signatureAlgorithm = sigAlgFor(keyAlgorithm, rng);
      const issuer = issuerFor(type, keyAlgorithm, rng);

      const usage = inferUsage(type, algoSpec.kind, rng);
      const fp = fingerprint(rng);
      const id = `ast_${(++n).toString().padStart(4, "0")}`;
      const lastAudit = isoOffsetDays(-rint(rng, 1, 120));

      const base = {
        id,
        type,
        subjectCN: cn,
        issuer,
        keyAlgorithm,
        keySize,
        signatureAlgorithm,
        issuedAt,
        expiresAt,
        fingerprint: fp,
        san,
        usage,
        location,
        team: team.name,
        owner: team.owner,
        environment: env,
        exposure,
        dataClassification: classification,
        lastAudit,
      };

      const risk = computeAssetRisk(base);
      assets.push({ ...base, risk });
    }
  }

  return assets;
}

function inferKeySize(keyAlg: string, _rng: Rng): number {
  const m = keyAlg.match(/(\d{3,4})/);
  if (m) return parseInt(m[1]!, 10);
  if (keyAlg.startsWith("ML-KEM")) return parseInt(keyAlg.split("-")[2]!, 10);
  if (keyAlg.startsWith("ML-DSA")) return parseInt(keyAlg.split("-")[2]!, 10);
  if (keyAlg.startsWith("SLH-DSA")) return 128;
  if (keyAlg === "AES-128") return 128;
  if (keyAlg === "AES-256") return 256;
  return 256;
}

function inferUsage(type: AssetType, _kind: string, rng: Rng): string[] {
  switch (type) {
    case "TLS Certificate":
      return rng() < 0.85 ? ["TLS Server Auth"] : ["TLS Server Auth", "TLS Client Auth"];
    case "Code-Signing Certificate":
      return ["Code Signing"];
    case "SSH Key":
      return ["SSH Auth"];
    case "KMS Master Key":
      return ["Key Wrapping", "Data Encryption"];
    case "JWT Signing Key":
      return ["Token Signing"];
    case "S/MIME Certificate":
      return ["Email Signing", "Email Encryption"];
    case "VPN/IPsec":
      return ["Key Exchange", "IKEv2"];
    case "CA Root":
      return ["Certificate Signing", "CRL Signing"];
    case "CA Intermediate":
      return ["Certificate Signing", "OCSP Signing"];
  }
}

// ── Singleton / cache (single demo tenant) ───────────────────────
let cached: CryptoAsset[] | null = null;
export function getAllAssets(): CryptoAsset[] {
  if (!cached) cached = generateAssets();
  return cached;
}

export function findAsset(id: string): CryptoAsset | undefined {
  return getAllAssets().find((a) => a.id === id);
}
