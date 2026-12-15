import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/config";
import { Analytics } from "@vercel/analytics/next";

// Brand font: self-hosted, trimmed to the characters the site uses, preloaded. "optional" means a slow
// first visit keeps the size-matched fallback instead of re-painting text when the font arrives.
const sans = localFont({ src: "./fonts/schibsted.woff2", variable: "--font-sans", display: "optional", weight: "400 900", adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Shine Properties · New projects, resale & rental flats in Mira Road East", template: `%s | ${SITE_NAME}` },
  description:
    "Shine Properties is a trusted real estate office in Sheetal Nagar, Mira Road East. New projects, resale flats and rentals across Mira Road, with home loans, legal paperwork and interiors.",
  applicationName: SITE_NAME,
  formatDetection: { telephone: false },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0f2520",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${sans.variable}`}>
      <body id="top">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
