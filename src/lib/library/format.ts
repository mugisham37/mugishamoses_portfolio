import { GROUPS, PRICING_LABEL } from "@/content/library/groups";

export const groupOf = (k: string | null | undefined) => GROUPS.find((g) => g.key === k);
export const accentOf = (k: string | null | undefined) => groupOf(k)?.accent ?? "bone";
export const pricingLabel = (p: string | null | undefined) => (p ? (PRICING_LABEL[p] ?? p.toUpperCase()) : null);

/** green < 120 days, amber < 365, grey otherwise / never. */
export function freshness(d: string | Date | null | undefined): "fresh" | "aging" | "stale" {
  if (!d) return "stale";
  const days = (Date.now() - new Date(d).getTime()) / 86_400_000;
  return days < 120 ? "fresh" : days < 365 ? "aging" : "stale";
}

export const compact = (n: number | string | null | undefined) => {
  const v = Number(n);
  return Number.isFinite(v) && v > 0
    ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(v).toUpperCase()
    : null;
};

export const isoDate = (d: string | Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : null);

export function ago(d: string | Date | null | undefined) {
  if (!d) return "";
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [u, n] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]] as const)
    if (s >= n) return rtf.format(-Math.floor(s / n), u);
  return "just now";
}
