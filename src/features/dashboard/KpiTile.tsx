import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import { cn, fmtInt } from "@/lib/utils";

interface KpiTileProps {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  trend?: number; // -1..1
  tone?: "default" | "critical" | "warn" | "good" | "quantum";
  icon?: React.ReactNode;
  decimals?: number;
  sparkline?: number[];
  hint?: string;
}

const TONE: Record<NonNullable<KpiTileProps["tone"]>, string> = {
  default: "text-fg",
  critical: "text-risk-critical",
  warn: "text-risk-high",
  good: "text-risk-low",
  quantum: "text-quantum",
};

export function KpiTile({
  label,
  value,
  suffix,
  prefix,
  trend = 0,
  tone = "default",
  icon,
  decimals = 0,
  sparkline,
  hint,
}: KpiTileProps) {
  const v = useAnimatedNumber(value, 1100);
  const trendUp = trend > 0;
  const trendNeutral = Math.abs(trend) < 0.005;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass rounded-2xl p-4 lift relative overflow-hidden"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            {label}
          </div>
          <div className={cn("mt-1.5 text-[28px] font-bold tabular-nums leading-none", TONE[tone])}>
            {prefix}
            {decimals === 0
              ? fmtInt(v)
              : v.toFixed(decimals)}
            {suffix && (
              <span className="text-base font-semibold ml-0.5 text-fg-muted">
                {suffix}
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div className="grid place-items-center h-8 w-8 rounded-lg border border-white/10 bg-white/[0.04] text-fg-muted">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className={cn("text-[11px] font-medium", trendNeutral ? "text-fg-subtle" : trendUp ? "text-risk-low" : "text-risk-high")}>
          {!trendNeutral && (
            <span>
              {trendUp ? "▲" : "▼"} {Math.abs(trend * 100).toFixed(1)}%
            </span>
          )}
          {trendNeutral && <span>— flat</span>}
          {hint && <span className="ml-1.5 text-fg-subtle">· {hint}</span>}
        </div>
        {sparkline && <Sparkline data={sparkline} color={tone === "critical" ? "#F43F5E" : tone === "warn" ? "#F97316" : tone === "good" ? "#22C55E" : "#A855F7"} />}
      </div>
    </motion.div>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length < 2) return null;
  const w = 80;
  const h = 22;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / span) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="text-fg-muted">
      <defs>
        <linearGradient id={`sp-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" />
      <polygon
        points={`0,${h} ${points} ${w},${h}`}
        fill={`url(#sp-${color})`}
        opacity={0.6}
      />
    </svg>
  );
}
