/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  // Images are resized by ImageKit's CDN (see lib/img.ts), so the server never spends CPU on them.
  images: { unoptimized: true },
  // Styles arrive inside the HTML, so the first paint does not wait for a separate CSS file.
  experimental: {
    inlineCss: true,
    // Always compile from the current files in development. The on-disk dev cache can serve
    // outdated client code on Windows after files change outside the editor (causes hydration errors).
    turbopackFileSystemCacheForDev: false,
  },
  
  // Lets phones and tablets on the same Wi-Fi use the dev server (e.g. http://192.168.1.8:3000).
  // Without this, Next blocks the page scripts for those addresses and nothing is clickable.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],

  async headers() {
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      // Browsers only ever reach the site over HTTPS once they've seen it.
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      // No plugins, no <base> hijacking, forms only post to this site, and no other site may frame it.
      { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" },
    ];
    return [
      { source: "/:path*", headers: security },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
  async redirects() {
    // Old single-page hash URLs can't redirect server-side; these cover common paths.
    return [
      { source: "/properties/new", destination: "/new-projects", permanent: true },
      { source: "/new-properties", destination: "/new-projects", permanent: true },
    ];
  },
};
export default nextConfig;
