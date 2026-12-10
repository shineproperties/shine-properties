import Link from "next/link";
import { getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { SERVICES } from "@/lib/content";
import { waLink } from "@/lib/format";
import { Cta, JsonLd, PageHead } from "@/components/site/Blocks";
import { I, IconWA } from "@/components/icons";

export const revalidate = 3600;

export const metadata = pageMeta({
  title: "Real estate services in Mira Road · Buying, renting, home loans and interiors",
  description: "New project and resale buying, rentals, home loans, legal paperwork, interiors and property management in Mira Road East, all from Shine Properties.",
  path: "/services",
});

const LINKS: Record<string, string> = { project: "/new-projects", resale: "/resale", rent: "/rent" };

export default async function Services() {
  const s = await getSettings();
  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "Services" }]} title="Everything between choosing a home and moving in" lede="Buyers, sellers, tenants and owners work with one office for the search, the paperwork, the loan and the interiors.">
        <nav className="tabs" aria-label="Jump to a service">
          {SERVICES.map((x) => <a key={x.key} href={`#${x.key}`}>{x.name}</a>)}
        </nav>
      </PageHead>
      <section className="results" style={{ minHeight: 0 }}>
        <div className="wrap">
          {SERVICES.map((x) => (
            <article key={x.key} id={x.key} className="svc-detail">
              <div>
                <span className="svc-row" style={{ display: "inline-grid", padding: 0, border: 0 }}><span className="ico"><I n={x.icon} /></span></span>
                <h2>{x.name}</h2>
                <p className="lede">{x.line}</p>
              </div>
              <div>
                <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>{x.detail.map((d) => <li key={d}><I n="check" /><span>{d}</span></li>)}</ul>
                <div className="btns">
                  <a className="btn btn-wa" href={waLink(s.contact.whatsapp, `Hi Shine Properties, I would like help with ${x.name.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer"><IconWA /> Ask about {x.name.toLowerCase()}</a>
                  {LINKS[x.key] && <Link className="btn btn-outline" href={LINKS[x.key]}>See listings</Link>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Cta s={s} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />
    </>
  );
}
