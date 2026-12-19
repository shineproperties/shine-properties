import Link from "next/link";
import { getCatalog, getReviews, getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { FEATURES, STEPS } from "@/lib/content";
import { unsplash } from "@/lib/img";
import { Pic } from "@/components/site/Pic";
import { Cta, JsonLd, PageHead, Reviews, VisitOffice } from "@/components/site/Blocks";
import { I } from "@/components/icons";

export const revalidate = 3600;

export const metadata = pageMeta({
  title: "About Shine Properties · Real estate office in Sheetal Nagar, Mira Road East",
  description: "Shine Properties is a neighbourhood real estate office in Sheetal Nagar, Mira Road East, helping families buy, sell and rent homes with verified paperwork.",
  path: "/about",
});

export default async function About() {
  const [s, reviews, catalog] = await Promise.all([getSettings(), getReviews(), getCatalog()]);
  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "About us" }]} title="A neighbourhood office that knows Mira Road" lede="We help families buy, sell and rent homes across Mira Road East, with one team from the first visit to the keys." />

      <section className="section">
        <div className="wrap split">
          <div className="copy">
            <h2>Rooted in Sheetal Nagar, next to St. Joseph Church</h2>
            <p className="lede">Shine Properties is a real estate office near Holy Cross Convent School in Sheetal Nagar, Mira Road East.</p>
            <p>Most of our clients are families moving within Mira Road or moving here from the city. Many come back when it's time to rent out the old flat, sell, or move to something bigger, and they send friends and relatives our way.</p>
            <p>Because we work in one area every day, we know the societies, the developers and the owners. That means fewer wasted visits for you, and a clearer idea of what a home is really worth before you make an offer.</p>
            <p>We also handle the parts that usually cause stress: the home loan, the agreement, registration, the society transfer and, if you want it, the interiors.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
              <Link className="btn" href="/contact">Talk to us</Link>
              <Link className="btn btn-outline" href="/new-projects">Browse new projects</Link>
            </div>
          </div>
          <div className="split-media">
            <Pic src={unsplash("1560448204-e02f11c3d0e2")} alt="A bright living room in a newly furnished Mira Road flat" widths={[480, 720, 960, 1280, 1600, 1920]} sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
        </div>
      </section>

      {s.about.name && s.about.bio && (
        <section className="section section-alt" aria-labelledby="founder-title">
          <div className={`wrap ${s.about.photo ? "founder" : ""}`}>
            {s.about.photo && (
              <div className="founder-photo">
                <Pic src={s.about.photo} alt={s.about.name} widths={[360, 540, 720, 1080]} sizes="(max-width: 900px) 70vw, 30vw" width={600} height={750} />
              </div>
            )}
            <div className="founder-copy">
              <h2 id="founder-title">{s.about.name}</h2>
              {s.about.role && <p className="founder-role">{s.about.role}</p>}
              {s.about.bio.split(/\n\s*\n/).map((para, i) => <p key={i}>{para.trim()}</p>)}
            </div>
          </div>
        </section>
      )}

      <section className="wrap" aria-label="At a glance">
        <div className="facts-row">
          <div><strong>{catalog.count("new")}</strong><span>New projects listed now</span></div>
          <div><strong>{s.localities.length}</strong><span>Mira Road areas covered</span></div>
          <div><strong>6 days</strong><span>Open Tuesday to Sunday</span></div>
          <div><strong>{s.rating.value}</strong><span>Average Google rating</span></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap why">
          <div>
            <h2>How we work</h2>
            <p>Four promises we keep on every deal, whatever the budget.</p>
          </div>
          <ul className="why-list">
            {FEATURES.map((f) => <li key={f.title}><I n={f.icon} /><h3>{f.title}</h3><p>{f.text}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="section section-ink">
        <div className="wrap">
          <div className="sec-head"><div><h2>From requirement to keys</h2><p>What happens after your first call.</p></div></div>
          <ol className="steps">{STEPS.map((st) => <li key={st.title}><h3>{st.title}</h3><p>{st.text}</p></li>)}</ol>
        </div>
      </section>

      <div className="section-alt"><Reviews reviews={reviews} s={s} /></div>
      <VisitOffice s={s} />
      <Cta s={s} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
    </>
  );
}
