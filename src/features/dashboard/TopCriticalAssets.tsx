import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { CryptoAsset } from "@/lib/risk-engine";
import { RiskBadge } from "@/features/inventory/RiskBadge";
import { AlgorithmBadge } from "@/features/inventory/AlgorithmBadge";
import { daysUntil } from "@/lib/utils";

export function TopCriticalAssets({ assets }: { assets: CryptoAsset[] }) {
  const top = useMemo(
    () =>
      [...assets]
        .sort((a, b) => b.risk.score - a.risk.score)
        .slice(0, 6),
    [assets]
  );

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Top critical exposures
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Ranked by composite quantum risk
          </div>
        </div>
        <Link
          to="/inventory"
          className="text-xs text-quantum-300 hover:text-quantum-200 font-medium inline-flex items-center gap-1 link-underline"
        >
          View all
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <ul className="mt-3 flex-1 -mx-2 divide-y divide-white/[0.04]">
        {top.map((a) => {
          const d = daysUntil(a.expiresAt);
          return (
            <li key={a.id}>
              <Link
                to={`/asset/${a.id}`}
                className="group flex items-center gap-3 px-2 py-2.5 rounded-md hover:bg-white/[0.04] transition-colors"
              >
                <RiskBadge level={a.risk.level} pulse />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-fg group-hover:text-quantum-100">
                    {a.subjectCN}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-fg-muted">
                    <span>{a.type}</span>
                    <span>·</span>
                    <span>{a.team}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <AlgorithmBadge algorithm={a.keyAlgorithm} />
                  <span className="text-[10.5px] text-fg-subtle">
                    {d < 0
                      ? `expired ${-d}d ago`
                      : d < 365
                        ? `expires in ${d}d`
                        : `expires in ${Math.round(d / 30)}mo`}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
