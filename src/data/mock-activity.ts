import seedrandom from "seedrandom";
import { getAllAssets } from "@/data/mock-assets";

export interface ActivityEvent {
  id: string;
  ts: string; // ISO
  type: "discovered" | "expired" | "expiring" | "migrated" | "scan" | "alert" | "policy";
  title: string;
  detail: string;
  assetId?: string;
  actor: string;
}

const rng = seedrandom("activity-feed-2026");

const actors = [
  "AutoScan",
  "Aarav Sharma",
  "Priya Iyer",
  "Diego Hernandez",
  "Mei Tanaka",
  "Policy Engine",
  "Lukas Müller",
];

function pick<T>(a: readonly T[]): T {
  return a[Math.floor(rng() * a.length)]!;
}

export function getActivityFeed(): ActivityEvent[] {
  const assets = getAllAssets();
  const out: ActivityEvent[] = [];
  const sample = [...assets].sort(() => rng() - 0.5).slice(0, 30);
  for (let i = 0; i < sample.length; i++) {
    const a = sample[i]!;
    const minutesAgo = Math.floor(rng() * 60 * 24 * 4); // 4 days
    const ts = new Date(Date.now() - minutesAgo * 60_000).toISOString();
    const t = pick(["discovered", "expiring", "alert", "scan", "policy", "migrated"] as const);
    const actor = pick(actors);
    let title = "";
    let detail = "";
    switch (t) {
      case "discovered":
        title = `New ${a.type.toLowerCase()} discovered`;
        detail = `${a.subjectCN} (${a.keyAlgorithm}) added to inventory.`;
        break;
      case "expiring":
        title = `${a.keyAlgorithm} certificate expiring soon`;
        detail = `${a.subjectCN} expires soon — rotation window is the PQC migration opportunity.`;
        break;
      case "alert":
        title = `${a.risk.level} risk asset flagged`;
        detail = `${a.subjectCN} scored ${a.risk.score}/100 (${a.risk.level}).`;
        break;
      case "scan":
        title = `Continuous scan completed`;
        detail = `Re-evaluated ${a.team} cryptographic posture.`;
        break;
      case "policy":
        title = `PQC policy update applied`;
        detail = `Hybrid TLS now required for ${a.environment} ${a.type.toLowerCase()}s.`;
        break;
      case "migrated":
        title = `Asset queued for migration`;
        detail = `${a.subjectCN} added to roadmap — target ${a.risk.targetAlgorithm}.`;
        break;
    }
    out.push({ id: `evt_${i}`, ts, type: t, title, detail, assetId: a.id, actor });
  }
  return out.sort((a, b) => b.ts.localeCompare(a.ts));
}
