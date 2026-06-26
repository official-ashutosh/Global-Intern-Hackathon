import { isPQC } from "@/data/algorithms";
import { cn } from "@/lib/utils";

export function AlgorithmBadge({
  algorithm,
  className,
}: {
  algorithm: string;
  className?: string;
}) {
  const pq = isPQC(algorithm);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10.5px] font-semibold",
        pq
          ? "border-quantum-400/40 bg-quantum-500/10 text-quantum-200"
          : "border-white/10 bg-white/[0.04] text-fg-muted",
        className
      )}
    >
      {pq && <span className="h-1 w-1 rounded-full bg-quantum-300" />}
      {algorithm}
    </span>
  );
}
