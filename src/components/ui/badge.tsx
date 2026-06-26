import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide leading-tight",
  {
    variants: {
      variant: {
        default: "border-white/10 bg-white/5 text-fg",
        outline: "border-white/10 bg-transparent text-fg-muted",
        critical:
          "border-risk-critical/40 bg-risk-critical/10 text-risk-critical",
        high: "border-risk-high/40 bg-risk-high/10 text-risk-high",
        medium: "border-risk-medium/40 bg-risk-medium/10 text-risk-medium",
        low: "border-risk-low/40 bg-risk-low/10 text-risk-low",
        safe: "border-risk-safe/40 bg-risk-safe/10 text-risk-safe",
        quantum:
          "border-quantum-400/40 bg-quantum-500/15 text-quantum-200",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
