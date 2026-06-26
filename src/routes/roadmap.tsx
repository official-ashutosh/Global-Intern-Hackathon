import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  CalendarRange,
  ArrowRight,
  FileText,
  Users,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { getAllAssets } from "@/data/mock-assets";
import type { CryptoAsset, RiskLevel } from "@/lib/risk-engine";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/features/inventory/RiskBadge";
import { AlgorithmBadge } from "@/features/inventory/AlgorithmBadge";
import { useAppStore } from "@/store/app-store";
import { daysUntil, fmtInt, cn, initials } from "@/lib/utils";

interface Phase {
  id: string;
  label: string;
  subtitle: string;
  cutoffDays: number; // upper bound days; -1 means "no cap"
  tone: string;
}

const PHASES: Phase[] = [
  {
    id: "immediate",
    label: "Immediate · ≤30d",
    subtitle: "HNDL exposure · act now",
    cutoffDays: 30,
    tone: "from-risk-critical/30 to-risk-critical/0",
  },
  {
    id: "q1",
    label: "Q1 · ≤90d",
    subtitle: "Plan & pilot",
    cutoffDays: 90,
    tone: "from-risk-high/30 to-risk-high/0",
  },
  {
    id: "q2",
    label: "Q2 · ≤180d",
    subtitle: "Scale migrations",
    cutoffDays: 180,
    tone: "from-risk-medium/30 to-risk-medium/0",
  },
  {
    id: "y1",
    label: "1 Year · ≤365d",
    subtitle: "Normal rotation cycle",
    cutoffDays: 365,
    tone: "from-quantum-500/30 to-quantum-500/0",
  },
  {
    id: "y2plus",
    label: "Beyond · 1y+",
    subtitle: "Long-tail · roots & legacy",
    cutoffDays: -1,
    tone: "from-cyan-500/30 to-cyan-500/0",
  },
];

const RISK_FILTERS: RiskLevel[] = ["Critical", "High", "Medium", "Low"];

export function RoadmapPage() {
  const allAssets = useMemo(() => getAllAssets(), []);
  const { setReportOpen } = useAppStore();
  const [riskFilters, setRiskFilters] = useState<Set<RiskLevel>>(
    new Set(["Critical", "High", "Medium"])
  );
  const [teamFilter, setTeamFilter] = useState<string | null>(null);

  const teams = useMemo(
    () => Array.from(new Set(allAssets.map((a) => a.team))).sort(),
    [allAssets]
  );

  // Only items that need migration (i.e. not already PQC)
  const eligible = useMemo(
    () =>
      allAssets.filter(
        (a) =>
          !a.risk.isPostQuantum &&
          (teamFilter ? a.team === teamFilter : true) &&
          riskFilters.has(a.risk.level)
      ),
    [allAssets, teamFilter, riskFilters]
  );

  // Bucket by phase
  const buckets = useMemo(() => {
    const out: Record<string, CryptoAsset[]> = {};
    for (const p of PHASES) out[p.id] = [];
    for (const a of eligible) {
      const days = Math.max(0, daysUntil(a.expiresAt));
      const phase = PHASES.find((p) => p.cutoffDays === -1 || days <= p.cutoffDays);
      if (phase) out[phase.id]!.push(a);
    }
    // Sort each bucket by risk score desc
    for (const k of Object.keys(out)) {
      out[k] = out[k]!.sort((a, b) => b.risk.score - a.risk.score);
    }
    return out;
  }, [eligible]);

  return (
    <div className="px-6 lg:px-8 py-6 space-y-5 max-w-[1700px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end md:justify-between gap-3"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Migration roadmap</h1>
          <p className="text-sm text-fg-muted mt-1 max-w-2xl">
            Every vulnerable asset, bucketed into a migration phase by its
            natural rotation window. The goal: turn each renewal into a free
            move to post-quantum.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setReportOpen(true)}
          >
            <FileText className="h-3.5 w-3.5" />
            Generate executive report
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <Layers className="h-3 w-3" />
          Risk
        </div>
        {RISK_FILTERS.map((r) => {
          const active = riskFilters.has(r);
          return (
            <button
              key={r}
              onClick={() => {
                setRiskFilters((s) => {
                  const next = new Set(s);
                  if (next.has(r)) next.delete(r);
                  else next.add(r);
                  return next;
                });
              }}
              className={cn(
                "transition-opacity",
                !active && "opacity-40 hover:opacity-70"
              )}
            >
              <RiskBadge level={r} />
            </button>
          );
        })}
        <div className="h-5 w-px bg-white/10 mx-1" />
        <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <Users className="h-3 w-3" />
          Team
        </div>
        <select
          value={teamFilter ?? ""}
          onChange={(e) => setTeamFilter(e.target.value || null)}
          className="h-9 appearance-none rounded-lg border border-white/10 bg-white/[0.03] pl-3 pr-8 text-sm text-fg outline-none hover:bg-white/[0.05] focus:border-quantum-400/40"
        >
          <option value="" className="bg-bg-elevated">All teams</option>
          {teams.map((t) => (
            <option key={t} value={t} className="bg-bg-elevated">{t}</option>
          ))}
        </select>

        <div className="ml-auto text-xs text-fg-muted tabular-nums">
          {fmtInt(eligible.length)} asset{eligible.length === 1 ? "" : "s"} on
          the roadmap
        </div>
      </div>

      {/* Swimlanes */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {PHASES.map((p, i) => (
          <PhaseColumn
            key={p.id}
            phase={p}
            assets={buckets[p.id] ?? []}
            colIndex={i}
          />
        ))}
      </div>
    </div>
  );
}

function PhaseColumn({
  phase,
  assets,
  colIndex,
}: {
  phase: Phase;
  assets: CryptoAsset[];
  colIndex: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: colIndex * 0.05, duration: 0.4 }}
      className="glass rounded-2xl flex flex-col min-h-[300px]"
    >
      <div className="relative overflow-hidden rounded-t-2xl px-4 py-3 border-b border-white/5">
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${phase.tone}`}
        />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-fg-muted">
              <CalendarRange className="h-3 w-3" />
              {phase.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-fg">
              {phase.subtitle}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold tabular-nums text-fg">
              {assets.length}
            </div>
            <div className="text-[10.5px] text-fg-subtle">to migrate</div>
          </div>
        </div>
      </div>
      <div className="flex-1 p-3 space-y-2.5 overflow-y-auto max-h-[560px]">
        {assets.length === 0 && (
          <div className="grid place-items-center py-10 text-center">
            <CheckCircle2 className="h-6 w-6 text-risk-low/70 mb-2" />
            <div className="text-xs text-fg-muted">No items in this phase.</div>
          </div>
        )}
        {assets.slice(0, 18).map((a) => (
          <MigrationCard key={a.id} asset={a} />
        ))}
        {assets.length > 18 && (
          <div className="text-center text-[11px] text-fg-subtle">
            +{assets.length - 18} more…
          </div>
        )}
      </div>
    </motion.div>
  );
}

function MigrationCard({ asset }: { asset: CryptoAsset }) {
  const d = Math.max(0, daysUntil(asset.expiresAt));
  return (
    <Link
      to={`/asset/${asset.id}`}
      className="group block rounded-xl border border-white/5 bg-white/[0.02] p-3 hover:border-quantum-400/30 hover:bg-quantum-500/[0.04] transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-[12.5px] font-semibold text-fg truncate group-hover:text-quantum-100">
          {asset.subjectCN}
        </div>
        <RiskBadge level={asset.risk.level} />
      </div>
      <div className="mt-1 flex items-center gap-2">
        <AlgorithmBadge algorithm={asset.keyAlgorithm} />
        <ArrowRight className="h-3 w-3 text-fg-subtle" />
        <AlgorithmBadge algorithm={asset.risk.targetAlgorithm} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="font-mono normal-case tracking-normal text-[9.5px]"
        >
          {asset.type}
        </Badge>
        <div className="flex items-center gap-1.5 text-[10px] text-fg-subtle">
          <div className="grid place-items-center h-4 w-4 rounded-full bg-quantum-gradient text-[8px] font-bold text-white">
            {initials(asset.owner)}
          </div>
          <span className="truncate max-w-[80px]">{asset.team}</span>
          <span>·</span>
          <span className="tabular-nums">{d}d</span>
        </div>
      </div>
    </Link>
  );
}
