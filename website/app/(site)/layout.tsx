import Link from "next/link";
import Script from "next/script";
import type { Metadata } from "next";
import { getCatalog, getSettings } from "@/lib/data";
import { DEMO } from "@/lib/config";
import { agentSchema } from "@/lib/seo";
import { Footer, FloatingActions, Header, TopMarquee } from "@/components/site/Chrome";
import { JsonLd } from "@/components/site/Blocks";
import { EntryPopup } from "@/components/site/EntryPopup";

/** Google Search Console ownership tag, when one is saved in the admin. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return s.analytics.searchConsole ? { verification: { google: s.analytics.searchConsole } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, catalog] = await Promise.all([getSettings(), getCatalog()]);
  const counts = { new: catalog.count("new"), resale: catalog.count("resale"), rent: catalog.count("rent"), all: catalog.count() };
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {DEMO && (
        <div className="demo-note">
          <div className="wrap">
            <span>Demo mode: sample listings are shown until the database is connected.</span>
            <Link href="/admin">Open the admin panel</Link>
          </div>
        </div>
      )}
      <TopMarquee s={s} />
      <Header s={s} counts={counts} />
      <main id="main">{children}</main>
      <Footer s={s} />
      <FloatingActions s={s} />
      <EntryPopup popup={s.popup} whatsapp={s.contact.whatsapp} />
      <JsonLd data={agentSchema(s)} />
      {s.analytics.gaId && (
        <>
          {/* Google Analytics 4. The ID is checked against G-XXXX in lib/data.ts before it gets here. Only on the public site, never the admin. */}
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${s.analytics.gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.analytics.gaId}');`}
          </Script>
        </>
      )}
    </>
  );
}
