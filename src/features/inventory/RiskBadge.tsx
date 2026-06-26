import { Badge } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/risk-engine";
import { cn } from "@/lib/utils";

const VARIANT: Record<RiskLevel, "critical" | "high" | "medium" | "low" | "safe"> = {
  Critical: "critical",
  High: "high",
  Medium: "medium",
  Low: "low",
  Safe: "safe",
};

export function RiskBadge({
  level,
  className,
  pulse = false,
}: {
  level: RiskLevel;
  className?: string;
  pulse?: boolean;
}) {
  return (
    <Badge
      variant={VARIANT[level]}
      className={cn(
        pulse && level === "Critical" && "animate-pulse-glow",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          level === "Critical" && "bg-risk-critical",
          level === "High" && "bg-risk-high",
          level === "Medium" && "bg-risk-medium",
          level === "Low" && "bg-risk-low",
          level === "Safe" && "bg-risk-safe"
        )}
      />
      {level}
    </Badge>
  );
}
