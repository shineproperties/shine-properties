import type { Property } from "./types";

/** ₹1.25 Cr · ₹85 L · ₹25,000 */
export function inr(n: number, compact = true): string {
  if (!compact || n < 100000) return `₹${n.toLocaleString("en-IN")}`;
  if (n >= 10000000) return `₹${trim((n / 10000000).toFixed(2))} Cr`;
  return `₹${trim((n / 100000).toFixed(2))} L`;
}
const trim = (s: string) => s.replace(/\.?0+$/, "");

export function priceText(p: Pick<Property, "price" | "price_max" | "price_label" | "category">): string {
  if (p.price_label) return p.price_label;
  if (p.price == null) return "Price on request";
  if (p.category === "rent") return `${inr(p.price, false)}`;
  if (p.price_max && p.price_max > p.price) return `${inr(p.price)} – ${inr(p.price_max)}`;
  return p.category === "new" ? `${inr(p.price)} onwards` : inr(p.price);
}

export function bhkText(p: Pick<Property, "bhk_min" | "bhk_max" | "configurations">): string {
  if (p.configurations) return p.configurations;
  if (p.bhk_min == null) return "";
  if (p.bhk_max && p.bhk_max !== p.bhk_min) return `${p.bhk_min}–${p.bhk_max} BHK`;
  return `${p.bhk_min} BHK`;
}

export function areaText(p: Pick<Property, "carpet_min" | "carpet_max">): string {
  if (!p.carpet_min) return "";
  if (p.carpet_max && p.carpet_max !== p.carpet_min) return `${p.carpet_min}–${p.carpet_max} sq ft`;
  return `${p.carpet_min} sq ft`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function readingMinutes(md: string): number {
  return Math.max(1, Math.round(md.split(/\s+/).length / 220));
}

/** Escape for safe insertion into HTML attributes / JSON-LD. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** "Kanakia" → "Kanakia, Mira Road East"; avoids "Mira Road East, Mira Road East". */
export const place = (locality: string) => (/mira road/i.test(locality) ? locality : `${locality}, Mira Road East`);
