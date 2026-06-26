import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  format,
  formatDistanceToNowStrict,
  differenceInDays,
  parseISO,
} from "date-fns";

/** Tailwind class merger (shadcn convention) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format ISO date as "Mar 14, 2026" */
export function fmtDate(iso: string | Date) {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return format(d, "MMM d, yyyy");
}

/** "in 14d" / "3mo ago" */
export function fromNow(iso: string | Date) {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

/** Days until / since date (negative = past) */
export function daysUntil(iso: string | Date) {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return differenceInDays(d, new Date());
}

/** Truncate a fingerprint / hash for display */
export function shortHash(s: string, head = 6, tail = 4) {
  if (!s) return "";
  if (s.length <= head + tail + 1) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

/** Pretty number with comma thousands separator */
export function fmtInt(n: number) {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

/** Percent (0–1 or 0–100) → "73%" */
export function fmtPct(n: number, decimals = 0) {
  const v = n > 1 ? n : n * 100;
  return `${v.toFixed(decimals)}%`;
}

/** Compact number "12.4K" */
export function fmtCompact(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

/** Clamp a number */
export function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

/** Sleep helper */
export function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

/** Stable initials from a name string */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
