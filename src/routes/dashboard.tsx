import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Database,
  Zap,
  AlertOctagon,
  CalendarClock,
  ShieldCheck,
} from "lucide-react";
import { getAllAssets } from "@/data/mock-assets";
import { computeTenantQRS } from "@/lib/risk-engine";
import { daysUntil } from "@/lib/utils";
import { KpiTile } from "@/features/dashboard/KpiTile";
import { QuantumReadinessGauge } from "@/features/dashboard/QuantumReadinessGauge";
import { RiskBreakdownBar } from "@/features/dashboard/RiskBreakdownBar";
import { AlgorithmDonut } from "@/features/dashboard/AlgorithmDonut";
import { HNDLHeatmap } from "@/features/dashboard/HNDLHeatmap";
import { ExpirationTimeline } from "@/features/dashboard/ExpirationTimeline";
import { TopCriticalAssets } from "@/features/dashboard/TopCriticalAssets";
import { AiInsightCard } from "@/features/dashboard/AiInsightCard";
import { ActivityFeed } from "@/features/dashboard/ActivityFeed";

export function DashboardPage() {
  const assets = useMemo(() => getAllAssets(), []);
  const readiness = useMemo(() => computeTenantQRS(assets), [assets]);

  const kpis = useMemo(() => {
    const total = assets.length;
    const vulnerable = assets.filter((a) => !a.risk.isPostQuantum).length;
    const critical = assets.filter((a) => a.risk.level === "Critical").length;
    const expiringWindow = assets
      .map((a) => daysUntil(a.expiresAt))
      .filter((d) => d > 0);
    const avgDays = Math.round(
      expiringWindow.reduce((s, d) => s + d, 0) / Math.max(1, expiringWindow.length)
    );
    return {
      total,
      vulnerablePct: (vulnerable / total) * 100,
      critical,
      avgDays,
      qrs: readiness.score,
    };
  }, [assets, readiness.score]);

  return (
    <div className="px-6 lg:px-8 py-6 space-y-6 max-w-[1700px] mx-auto">
      <PageHeader />

      {/* KPI strip */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06 } },
        }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        <KpiTile
          label="Total assets"
          value={kpis.total}
          tone="default"
          icon={<Database className="h-4 w-4" />}
          trend={0.04}
          hint="vs last scan"
          sparkline={[18, 19, 22, 24, 23, 26, 28, 30]}
        />
        <KpiTile
          label="Quantum-vulnerable"
          value={kpis.vulnerablePct}
          decimals={1}
          suffix="%"
          tone="warn"
          icon={<Zap className="h-4 w-4" />}
          trend={-0.012}
          hint="trending down"
          sparkline={[88, 87, 86, 86, 85, 84, 83, 83]}
        />
        <KpiTile
          label="Critical risk"
          value={kpis.critical}
          tone="critical"
          icon={<AlertOctagon className="h-4 w-4" />}
          trend={0.05}
          hint="needs action ≤6mo"
          sparkline={[6, 8, 7, 9, 11, 10, 12, 12]}
        />
        <KpiTile
          label="Avg days to expiry"
          value={kpis.avgDays}
          tone="default"
          icon={<CalendarClock className="h-4 w-4" />}
          trend={-0.02}
          hint="rotation horizon"
          sparkline={[330, 320, 318, 312, 308, 305, 302, 300]}
        />
        <KpiTile
          label="Quantum readiness"
          value={kpis.qrs}
          suffix="/100"
          tone="quantum"
          icon={<ShieldCheck className="h-4 w-4" />}
          trend={0.08}
          hint={readiness.status}
          sparkline={[14, 18, 22, 28, 32, 36, 40, kpis.qrs]}
        />
      </motion.div>

      {/* AI insight */}
      <AiInsightCard assets={assets} />

      {/* Row: gauge + algo donut + risk bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <QuantumReadinessGauge readiness={readiness} />
        </div>
        <div className="lg:col-span-4">
          <AlgorithmDonut assets={assets} />
        </div>
        <div className="lg:col-span-3">
          <RiskBreakdownBar assets={assets} />
        </div>
      </div>

      {/* Row: heatmap + timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <HNDLHeatmap assets={assets} />
        </div>
        <div className="lg:col-span-7">
          <ExpirationTimeline assets={assets} />
        </div>
      </div>

      {/* Row: critical assets + activity feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <TopCriticalAssets assets={assets} />
        </div>
        <div className="lg:col-span-5">
          <ActivityFeed />
        </div>
      </div>

      <div className="h-6" />
    </div>
  );
}

function PageHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col md:flex-row md:items-end md:justify-between gap-3"
    >
      <div>
        <div className="flex items-center gap-2 chip">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 rounded-full bg-risk-low animate-ping" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-risk-low" />
          </span>
          Inventory live · last scan moments ago
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Quantum posture overview
        </h1>
        <p className="text-sm text-fg-muted mt-1 max-w-2xl">
          A single pane of glass for your cryptographic estate. Every signal here
          is derived from the live inventory — drill into anything for AI-grounded
          explanations and migration paths.
        </p>
      </div>
    </motion.div>
  );
}
