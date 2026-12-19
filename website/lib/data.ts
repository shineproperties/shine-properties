import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { DEMO } from "./config";
import { publicDb } from "./supabase";
import { catalogFor, type Catalog } from "./catalog";
import { DEFAULT_SETTINGS } from "./demo-data";
import { readDemo } from "./demo-db";
import { safeHref, safeMapEmbed } from "./safe-url";
import type { Partner, Post, Property, Review, Settings } from "./types";

/**
 * Caching layers (fastest first):
 *  1. React cache()     — one fetch per request, shared by layout + page + metadata.
 *  2. unstable_cache    — Next.js data cache, shared across ALL visitors. Tagged, so the admin
 *                         panel can purge exactly what changed (see /api/revalidate).
 *  3. Hourly fallback   — `revalidate: 3600` keeps data fresh even if a purge is missed,
 *                         and keeps the free Supabase project active so it never pauses.
 * Pages themselves are statically generated (ISR), so most visits never reach the database.
 */
const HOUR = 3600;

/** Live: shared data cache with tags. Demo: read the local file directly (instant, never stale). */
function cached<T>(fn: () => Promise<T>, key: string, tag: string): () => Promise<T> {
  return DEMO ? fn : unstable_cache(fn, [key], { tags: [tag], revalidate: HOUR });
}

const PROPERTY_COLUMNS =
  "id,slug,title,category,status,featured,sort_order,price,price_max,price_label,deposit,bhk_min,bhk_max,configurations,carpet_min,carpet_max,locality,address,builder,possession,rera,furnishing,floor,age,parking,facing,description,highlights,amenities,images,map_url,seo_title,seo_description,details,created_at,updated_at";

const fetchProperties = cached(
  async (): Promise<Property[]> => {
    const db = publicDb();
    if (!db) return (await readDemo()).properties.filter((p) => p.status === "published").map((p) => ({ ...p, details: p.details || {} }));
    const { data, error } = await db.from("properties").select(PROPERTY_COLUMNS).eq("status", "published");
    if (error) throw new Error(`properties: ${error.message}`);
    return ((data as Property[]) ?? []).map((p) => ({ ...p, details: p.details || {} }));
  },
  "properties-v1",
  "properties"
);

export const getCatalog = cache(async (): Promise<Catalog> => catalogFor(await fetchProperties()));

const fetchSettings = cached(
  async (): Promise<Settings> => {
    const db = publicDb();
    if (!db) return mergeSettings((await readDemo()).settings);
    const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
    if (error) throw new Error(`settings: ${error.message}`);
    return mergeSettings(data?.data);
  },
  "settings-v2",
  "settings"
);
// Merged again after the cache: a copy saved by an older version of the site may lack newer keys.
export const getSettings = cache(async (): Promise<Settings> => mergeSettings(await fetchSettings()));

/** Deep-ish merge so new settings keys always have a default even if the stored JSON is older. */
export function mergeSettings(stored: Partial<Settings> | null | undefined): Settings {
  const s = stored || {};
  const out = { ...DEFAULT_SETTINGS } as Settings;
  for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    const v = s[k];
    if (v == null) continue;
    const d = DEFAULT_SETTINGS[k];
    (out as any)[k] = Array.isArray(d) || typeof d !== "object" ? v : { ...d, ...(v as object) };
  }
  // Admin-entered links are checked before they reach the page (see lib/safe-url.ts).
  const c = out.contact;
  out.contact = {
    ...c,
    directions: safeHref(c.directions),
    reviewsUrl: safeHref(c.reviewsUrl),
    writeReviewUrl: safeHref(c.writeReviewUrl),
    requirementsForm: /^https:\/\/[^\s"<>]+$/i.test((c.requirementsForm || "").trim()) ? c.requirementsForm.trim() : "",
    mapsEmbed: safeMapEmbed(c.mapsEmbed) || "",
  };
  out.hero = { ...out.hero, slides: (Array.isArray(out.hero.slides) ? out.hero.slides : []).slice(0, 4) };
  // Only a real GA4 ID or Search Console code reaches the page.
  const ga = (out.analytics.gaId || "").trim().toUpperCase();
  const gsc = (out.analytics.searchConsole || "").trim().replace(/^.*content=["']?([^"'\s>]+).*$/i, "$1");
  out.analytics = { gaId: /^G-[A-Z0-9]{4,16}$/.test(ga) ? ga : "", searchConsole: /^[A-Za-z0-9_-]{10,100}$/.test(gsc) ? gsc : "" };
  out.socials = (out.socials || []).map((x) => ({ ...x, url: safeHref(x.url) }));
  out.marquee = { ...out.marquee, items: (out.marquee.items || []).map((it) => ({ ...it, link: safeHref(it.link, "/") })) };
  return out;
}

const fetchPosts = cached(
  async (): Promise<Post[]> => {
    const db = publicDb();
    if (!db) return (await readDemo()).blog_posts.filter((p) => p.status === "published").sort((a, b) => (b.published_at || "").localeCompare(a.published_at || ""));
    const { data, error } = await db
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) throw new Error(`posts: ${error.message}`);
    return (data as Post[]) ?? [];
  },
  "posts-v1",
  "posts"
);
export const getPosts = cache(fetchPosts);
export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug);
}

const fetchReviews = cached(
  async (): Promise<Review[]> => {
    const db = publicDb();
    if (!db) return (await readDemo()).reviews.filter((r) => r.published).sort((a, b) => a.sort_order - b.sort_order);
    const { data, error } = await db.from("reviews").select("*").eq("published", true).order("sort_order");
    if (error) throw new Error(`reviews: ${error.message}`);
    return (data as Review[]) ?? [];
  },
  "reviews-v1",
  "reviews"
);
export const getReviews = cache(fetchReviews);

const fetchPartners = cached(
  async (): Promise<Partner[]> => {
    const db = publicDb();
    if (!db) return (await readDemo()).partners.filter((r) => r.published).sort((a, b) => a.sort_order - b.sort_order);
    const { data, error } = await db.from("partners").select("*").eq("published", true).order("sort_order");
    if (error) throw new Error(`partners: ${error.message}`);
    return (data as Partner[]) ?? [];
  },
  "partners-v1",
  "partners"
);
export const getPartners = cache(fetchPartners);

export { DEMO };
