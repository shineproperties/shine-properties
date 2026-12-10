export const BUDGETS = {
  sale: [
    ["", "Any budget"], ["0-7500000", "Up to ₹75 L"], ["7500000-10000000", "₹75 L – ₹1 Cr"],
    ["10000000-15000000", "₹1 Cr – ₹1.5 Cr"], ["15000000-25000000", "₹1.5 Cr – ₹2.5 Cr"], ["25000000-", "Above ₹2.5 Cr"],
  ],
  rent: [["", "Any budget"], ["0-20000", "Up to ₹20,000"], ["20000-30000", "₹20,000 – ₹30,000"], ["30000-50000", "₹30,000 – ₹50,000"], ["50000-", "Above ₹50,000"]],
} as const;

/** Value of the "Custom range" choice in budget dropdowns. */
export const CUSTOM = "custom";

export function parseBudget(v?: string | null): { min?: number; max?: number } {
  if (!v || v === CUSTOM) return {};
  const [a, b] = v.split("-");
  const min = a ? Number(a) : undefined;
  const max = b ? Number(b) : undefined;
  return { min: Number.isFinite(min) ? min : undefined, max: Number.isFinite(max) ? max : undefined };
}

/**
 * Reads an amount the way people type it in India: "85 lakh", "85L", "1.2 cr", "1.2Cr",
 * "25k", "25,000", "8500000". Returns rupees, or null if it isn't a usable number.
 */
export function parseAmount(v?: string | null): number | null {
  const t = String(v ?? "").toLowerCase().replace(/₹|rs\.?|inr/g, "").trim();
  if (!t) return null;
  const m = t.match(/^([\d,]*\.?\d+)\s*(crores?|cr|lakhs?|lacs?|lac|l|k|thousand)?$/);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(n) || n < 0) return null;
  const unit = m[2] || "";
  const mult = unit.startsWith("cr") ? 1e7 : /^(lakh|lac|l$)/.test(unit) ? 1e5 : unit === "k" || unit === "thousand" ? 1e3 : 1;
  return Math.round(n * mult);
}

/** Budget from a URL: a custom min/max wins over a preset. Swaps a reversed range. */
export function budgetFromParams(get: (k: string) => string | null | undefined): { min?: number; max?: number } {
  let min = parseAmount(get("min")) ?? undefined;
  let max = parseAmount(get("max")) ?? undefined;
  if (min == null && max == null) return parseBudget(get("budget"));
  if (min != null && max != null && min > max) [min, max] = [max, min];
  return { min, max };
}
