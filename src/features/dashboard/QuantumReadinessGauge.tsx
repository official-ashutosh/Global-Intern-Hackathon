import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import type { QuantumReadiness } from "@/lib/risk-engine";

interface Props {
  readiness: QuantumReadiness;
}

export function QuantumReadinessGauge({ readiness }: Props) {
  const target = readiness.score;
  const animated = useAnimatedNumber(target, 1400);
  const size = 200;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = Math.PI * 2 * r;
  // animated arc length
  const arc = (animated / 100) * c;

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Quantum Readiness Score
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Composite indicator across 4 dimensions
          </div>
        </div>
        <StatusPill status={readiness.status} />
      </div>

      <div className="mt-3 flex items-center gap-5 flex-1">
        <div className="relative shrink-0">
          <svg width={size} height={size} className="-rotate-90">
            <defs>
              <linearGradient id="qrs-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="35%" stopColor="#F97316" />
                <stop offset="60%" stopColor="#EAB308" />
                <stop offset="85%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={stroke}
              fill="none"
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke="url(#qrs-grad)"
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c - arc}
              style={{ filter: "drop-shadow(0 0 12px rgba(168,85,247,0.35))" }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-wider text-fg-subtle">
                Score
              </div>
              <div className="text-5xl font-extrabold tabular-nums text-fg">
                {Math.round(animated)}
              </div>
              <div className="text-xs text-fg-muted">/ 100</div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2.5">
          {readiness.dimensions.map((d) => (
            <DimensionBar key={d.id} label={d.label} score={d.score} detail={d.detail} />
          ))}
        </div>
      </div>
    </div>
  );
}

function DimensionBar({
  label,
  score,
  detail,
}: {
  label: string;
  score: number; // 0-25
  detail: string;
}) {
  const pct = (score / 25) * 100;
  const animated = useAnimatedNumber(pct, 1100);
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-fg-muted font-medium">{label}</span>
        <span className="text-fg font-semibold tabular-nums">{score}/25</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
        <div
          className="h-full rounded-full bg-quantum-gradient"
          style={{ width: `${animated}%`, transition: "none" }}
        />
      </div>
      <div className="mt-1 text-[10.5px] text-fg-subtle leading-tight">{detail}</div>
    </div>
  );
}

function StatusPill({ status }: { status: QuantumReadiness["status"] }) {
  const tone =
    status === "Quantum Ready"
      ? "text-risk-safe border-risk-safe/40 bg-risk-safe/10"
      : status === "On Track"
        ? "text-risk-low border-risk-low/40 bg-risk-low/10"
        : status === "At Risk"
          ? "text-risk-high border-risk-high/40 bg-risk-high/10"
          : "text-risk-critical border-risk-critical/40 bg-risk-critical/10";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone}`}
    >
      {status}
    </span>
  );
}
