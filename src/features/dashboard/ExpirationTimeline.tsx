import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { format, addMonths, parseISO, startOfMonth } from "date-fns";
import type { CryptoAsset } from "@/lib/risk-engine";
import { isPQC } from "@/data/algorithms";

interface Bucket {
  label: string;
  monthIdx: number;
  vulnerable: number;
  postQuantum: number;
}

export function ExpirationTimeline({ assets }: { assets: CryptoAsset[] }) {
  const data = useMemo<Bucket[]>(() => {
    const now = startOfMonth(new Date());
    const buckets: Bucket[] = [];
    for (let i = 0; i < 36; i++) {
      const d = addMonths(now, i);
      buckets.push({
        label: i % 3 === 0 ? format(d, "MMM yy") : "",
        monthIdx: i,
        vulnerable: 0,
        postQuantum: 0,
      });
    }
    for (const a of assets) {
      const d = parseISO(a.expiresAt);
      const monthDiff =
        (d.getFullYear() - now.getFullYear()) * 12 +
        (d.getMonth() - now.getMonth());
      if (monthDiff < 0 || monthDiff >= 36) continue;
      const b = buckets[monthDiff]!;
      if (isPQC(a.keyAlgorithm)) b.postQuantum++;
      else b.vulnerable++;
    }
    return buckets;
  }, [assets]);

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Expiration timeline · next 36 months
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Every rotation is a migration opportunity
          </div>
        </div>
        <Legend />
      </div>

      <div className="flex-1 mt-3 min-h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: -28 }}>
            <defs>
              <linearGradient id="vuln-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pqc-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A855F7" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#A855F7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="rgba(255,255,255,0.3)"
              fontSize={10}
              interval={2}
              tickLine={false}
              axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.3)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ stroke: "rgba(168,85,247,0.4)", strokeWidth: 1 }}
              contentStyle={{
                background: "rgba(23,25,53,0.95)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelFormatter={(_, p) => {
                const idx = p[0]?.payload?.monthIdx ?? 0;
                return format(addMonths(new Date(), idx), "MMMM yyyy");
              }}
            />
            <Area
              type="monotone"
              dataKey="vulnerable"
              stackId="1"
              stroke="#F43F5E"
              strokeWidth={1.5}
              fill="url(#vuln-grad)"
              name="Quantum-vulnerable"
            />
            <Area
              type="monotone"
              dataKey="postQuantum"
              stackId="1"
              stroke="#A855F7"
              strokeWidth={1.5}
              fill="url(#pqc-grad)"
              name="Post-quantum"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[10.5px] text-fg-muted">
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-risk-critical" />
        Vulnerable
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-quantum-400" />
        Post-quantum
      </span>
    </div>
  );
}
