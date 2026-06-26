import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  KeyRound,
  ScanSearch,
  Sparkles,
  FileWarning,
  CircleCheck,
} from "lucide-react";
import { fromNow } from "@/lib/utils";
import { getActivityFeed, type ActivityEvent } from "@/data/mock-activity";

const ICON: Record<ActivityEvent["type"], React.ComponentType<{ className?: string }>> = {
  discovered: KeyRound,
  expired: FileWarning,
  expiring: FileWarning,
  migrated: CircleCheck,
  scan: ScanSearch,
  alert: ShieldAlert,
  policy: Sparkles,
};

const ICON_TONE: Record<ActivityEvent["type"], string> = {
  discovered: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
  expired: "text-risk-critical bg-risk-critical/10 border-risk-critical/30",
  expiring: "text-risk-high bg-risk-high/10 border-risk-high/30",
  migrated: "text-risk-low bg-risk-low/10 border-risk-low/30",
  scan: "text-quantum-200 bg-quantum-500/10 border-quantum-400/30",
  alert: "text-risk-critical bg-risk-critical/10 border-risk-critical/30",
  policy: "text-quantum-200 bg-quantum-500/10 border-quantum-400/30",
};

export function ActivityFeed() {
  const events = useMemo(() => getActivityFeed(), []);

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            Live activity
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Continuous discovery & risk events
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-[10.5px] text-fg-subtle">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-risk-low animate-ping" />
            <span className="relative h-2 w-2 rounded-full bg-risk-low" />
          </span>
          Live
        </span>
      </div>

      <ul className="mt-3 flex-1 overflow-y-auto -mx-2 pr-1 max-h-[420px]">
        {events.map((e, i) => {
          const Icon = ICON[e.type];
          return (
            <motion.li
              key={e.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.025, duration: 0.3 }}
              className="px-2 py-2 rounded-md hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`mt-0.5 grid place-items-center h-7 w-7 shrink-0 rounded-lg border ${ICON_TONE[e.type]}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-fg truncate">
                    {e.title}
                  </div>
                  <div className="text-[11px] text-fg-muted leading-snug">
                    {e.detail}
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-fg-subtle">
                    {e.actor} · {fromNow(e.ts)}
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
