/**
 * Guards for links and embeds that come from the admin panel.
 * Even if an admin account were ever misused, these stop a "javascript:" link or a
 * hostile page in the map frame from running code on the public site.
 */

/** Allows web links, phone, email, WhatsApp and in-site paths. Anything else becomes the fallback. */
export function safeHref(url: unknown, fallback = "#"): string {
  if (typeof url !== "string") return fallback;
  const u = url.trim();
  if (!u) return fallback;
  if (/^\/(?!\/)/.test(u) || u.startsWith("#")) return u; // in-site path, not protocol-relative
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  return fallback;
}

const MAP_HOSTS = /^(www\.)?google\.[a-z.]+$|^maps\.google\.[a-z.]+$/i;

/** Allows only Google Maps pages inside the map frame. Anything else returns null (no frame shown). */
export function safeMapEmbed(url: unknown): string | null {
  if (typeof url !== "string" || !url.trim()) return null;
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:" || !MAP_HOSTS.test(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}
