import type { MetadataRoute } from "next";
import { getCatalog, getPosts } from "@/lib/data";
import { SITE_URL } from "@/lib/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, posts] = await Promise.all([getCatalog(), getPosts()]);
  const now = new Date();
  const fixed: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "daily"], ["/new-projects", 0.95, "daily"], ["/resale", 0.8, "daily"], ["/rent", 0.8, "daily"],
    ["/properties", 0.7, "daily"], ["/blog", 0.7, "weekly"], ["/services", 0.6, "monthly"], ["/about", 0.6, "monthly"], ["/contact", 0.6, "monthly"], ["/disclaimer", 0.2, "yearly"],
  ];
  return [
    ...fixed.map(([p, priority, changeFrequency]) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency, priority })),
    ...catalog.all.map((p) => ({
      url: `${SITE_URL}/property/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "weekly" as const,
      priority: p.category === "new" ? 0.85 : 0.7,
      images: p.images.slice(0, 5).map((i) => i.url),
    })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
