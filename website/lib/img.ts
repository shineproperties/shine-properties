import { IMAGEKIT_ENDPOINT } from "./config";

/**
 * Builds a resized, compressed image URL.
 * - ImageKit: uses URL transforms (w, q, f-auto → AVIF/WebP automatically).
 * - Unsplash (demo images): uses its own resize params.
 * Resizing happens on the image CDN, never on our server, so hosting stays cheap and fast.
 */
export function imgUrl(src: string, width: number, quality = 72): string {
  if (!src) return src;
  const isIK = src.includes("ik.imagekit.io") || (IMAGEKIT_ENDPOINT && src.startsWith(IMAGEKIT_ENDPOINT));
  if (isIK) {
    const sep = src.includes("?") ? "&" : "?";
    return `${src}${sep}tr=w-${width},q-${quality},f-auto`;
  }
  if (src.includes("images.unsplash.com")) {
    const u = src.split("?")[0];
    return `${u}?auto=format&fit=crop&w=${width}&q=${quality}`;
  }
  return src;
}

export function srcSet(src: string, widths: number[], quality?: number): string {
  return widths.map((w) => `${imgUrl(src, w, quality)} ${w}w`).join(", ");
}

/** Unsplash helper for demo data only. */
export const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;
