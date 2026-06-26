import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "framer-motion";
import type { CryptoAsset } from "@/lib/risk-engine";
import { isPQC } from "@/data/algorithms";
import { useAppStore } from "@/store/app-store";
import { fmtInt, fmtPct, cn } from "@/lib/utils";

// Group RSA-* / ECDSA-* into families for legibility
function familyOf(alg: string): string {
  if (alg.startsWith("RSA")) return alg; // keep sizes
  if (alg.startsWith("ECDSA") || alg.startsWith("ECDH")) return alg;
  if (alg.startsWith("ML-KEM")) return "ML-KEM";
  if (alg.startsWith("ML-DSA")) return "ML-DSA";
  if (alg.startsWith("SLH-DSA")) return "SLH-DSA";
  return alg;
}

const COLORS = [
  "#F43F5E",
  "#F97316",
  "#EAB308",
  "#A855F7",
  "#22D3EE",
  "#22C55E",
  "#6366F1",
  "#EC4899",
  "#10B981",
];

export function AlgorithmDonut({ assets }: { assets: CryptoAsset[] }) {
  const { algorithmFilter, setAlgorithmFilter } = useAppStore();
  const { data, totals } = useMemo(() => {
    const counts = new Map<string, { count: number; pq: boolean }>();
    for (const a of assets) {
      const f = familyOf(a.keyAlgorithm);
      const prev = counts.get(f);
      counts.set(f, {
        count: (prev?.count ?? 0) + 1,
        pq: isPQC(a.keyAlgorithm) || (prev?.pq ?? false),
      });
    }
    const arr = Array.from(counts.entries())
      .map(([name, v], i) => ({
        name,
        value: v.count,
        pq: v.pq,
        fill: v.pq ? "#A855F7" : COLORS[i % COLORS.length]!,
      }))
      .sort((a, b) => b.value - a.value);
    const totalPq = arr.filter((d) => d.pq).reduce((s, d) => s + d.value, 0);
    const total = arr.reduce((s, d) => s + d.value, 0);
    return {
      data: arr,
      totals: { total, pq: totalPq, vuln: total - totalPq },
    };
  }, [assets]);

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Algorithm distribution
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Click a slice to filter the inventory
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10.5px] uppercase tracking-wider text-fg-subtle">
            Post-quantum
          </div>
          <div className="text-sm font-semibold text-quantum">
            {fmtPct(totals.pq / Math.max(1, totals.total), 1)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-1 items-center gap-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="relative w-[180px] h-[180px] shrink-0"
        >
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={2}
                stroke="rgba(0,0,0,0.4)"
                onClick={(e: any) =>
                  setAlgorithmFilter(
                    algorithmFilter === e.name ? null : (e.name as string)
                  )
                }
              >
                {data.map((d) => (
                  <Cell
                    key={d.name}
                    fill={d.fill}
                    opacity={
                      algorithmFilter && algorithmFilter !== d.name ? 0.35 : 1
                    }
                    cursor="pointer"
                  />
                ))}
              </Pie>
              <Tooltip
                cursor={false}
                contentStyle={{
                  background: "rgba(23,25,53,0.92)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value: any, name: any) => [`${value} assets`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="text-[9.5px] uppercase tracking-wider text-fg-subtle">
                Vulnerable
              </div>
              <div className="text-xl font-bold tabular-nums text-fg">
                {fmtInt(totals.vuln)}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex-1 min-w-0 max-h-[180px] overflow-y-auto pr-1 -mr-1">
          <ul className="space-y-1">
            {data.map((d) => {
              const isActive = algorithmFilter === d.name;
              const pct = (d.value / Math.max(1, totals.total)) * 100;
              return (
                <li key={d.name}>
                  <button
                    onClick={() =>
                      setAlgorithmFilter(isActive ? null : d.name)
                    }
                    className={cn(
                      "w-full flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                      isActive
                        ? "bg-quantum-500/15 text-fg border border-quantum-400/30"
                        : "hover:bg-white/[0.04] text-fg-muted border border-transparent"
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: d.fill }}
                      />
                      <span className="font-mono truncate">{d.name}</span>
                      {d.pq && (
                        <span className="text-[9px] font-bold text-quantum-300 uppercase">
                          PQC
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {d.value}{" "}
                      <span className="text-fg-subtle">· {pct.toFixed(0)}%</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
