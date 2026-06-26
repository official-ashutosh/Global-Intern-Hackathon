import { useMemo } from "react";
import { motion } from "framer-motion";
import type { CryptoAsset, RiskLevel } from "@/lib/risk-engine";
import { RISK_COLOR, RISK_LEVELS } from "@/lib/risk-engine";
import { useAppStore } from "@/store/app-store";
import { fmtInt, fmtPct, cn } from "@/lib/utils";

export function RiskBreakdownBar({ assets }: { assets: CryptoAsset[] }) {
  const { setRiskFilter, riskFilter } = useAppStore();
  const counts = useMemo(() => {
    const m: Record<RiskLevel, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      Safe: 0,
    };
    for (const a of assets) m[a.risk.level]++;
    return m;
  }, [assets]);
  const total = Math.max(1, assets.length);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Risk distribution
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Click a band to filter inventory
          </div>
        </div>
        <div className="text-xs text-fg-subtle">{fmtInt(total)} assets</div>
      </div>

      <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full border border-white/5">
        {RISK_LEVELS.map((lvl, idx) => {
          const pct = (counts[lvl] / total) * 100;
          if (pct <= 0) return null;
          const isActive = riskFilter === lvl;
          return (
            <motion.button
              key={lvl}
              type="button"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.05 * idx }}
              onClick={() => setRiskFilter(riskFilter === lvl ? null : lvl)}
              className={cn(
                "relative h-full transition-opacity hover:opacity-90",
                !isActive && riskFilter && "opacity-50"
              )}
              style={{ backgroundColor: RISK_COLOR[lvl] }}
              aria-label={`Filter by ${lvl}`}
              title={`${lvl} — ${counts[lvl]} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {RISK_LEVELS.map((lvl) => {
          const pct = (counts[lvl] / total) * 100;
          const isActive = riskFilter === lvl;
          return (
            <button
              key={lvl}
              onClick={() => setRiskFilter(riskFilter === lvl ? null : lvl)}
              className={cn(
                "group rounded-lg border bg-white/[0.02] px-2.5 py-2 text-left transition-colors",
                isActive
                  ? "border-quantum-400/40 bg-quantum-500/5"
                  : "border-white/5 hover:border-white/15"
              )}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: RISK_COLOR[lvl] }}
                />
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-muted">
                  {lvl}
                </span>
              </div>
              <div className="mt-1 text-lg font-bold tabular-nums text-fg">
                {counts[lvl]}
              </div>
              <div className="text-[10.5px] text-fg-subtle">{fmtPct(pct, 1)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
