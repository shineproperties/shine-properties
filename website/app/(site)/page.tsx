import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog, getPartners, getPosts, getReviews, getSettings } from "@/lib/data";
import { faqSchema, listSchema, pageMeta } from "@/lib/seo";
import { FAQS, FEATURES, SERVICES, STEPS } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { unsplash } from "@/lib/img";
import { PropertyCard } from "@/components/site/PropertyCard";
import { HeroSearch } from "@/components/site/HeroSearch";
import { HeroSlides } from "@/components/site/HeroSlides";
import { Pic, Placeholder } from "@/components/site/Pic";
import { Cta, JsonLd, Reviews, Stars, VisitOffice } from "@/components/site/Blocks";
import { OpenStatus } from "@/components/site/OpenStatus";
import { PartnersMarquee } from "@/components/site/Chrome";
import { I } from "@/components/icons";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Shine Properties · New projects, resale & rental flats in Mira Road East",
  description:
    "Explore new projects in Mira Road East with Shine Properties: 1, 2 and 3 BHK homes compared on carpet area and all-inclusive price. Resale flats, rentals, home loans and paperwork from one local office.",
  path: "/",
});

const HOME_LIMIT = 12;

export default async function Home() {
  const [catalog, s, reviews, posts, partners] = await Promise.all([getCatalog(), getSettings(), getReviews(), getPosts(), getPartners()]);
  const newProjects = catalog.query({ category: "new", perPage: HOME_LIMIT }).items;
  const totalNew = catalog.count("new");
  const areas = s.localities.map((l) => [l, catalog.localityCounts.get(l) || 0] as const);
  const title = s.hero.title.replace(/\*/g, "");
  const slides = [
    { image: s.hero.image, title, subtitle: s.hero.subtitle },
    ...s.hero.slides.filter((x) => x.image).map((x) => ({ image: x.image, title: (x.title || title).replace(/\*/g, ""), subtitle: x.subtitle || (x.title ? "" : s.hero.subtitle) })),
  ].filter((x) => x.image);

  return (
    <>
      <HeroSlides slides={slides}>
        <div className="hero-facts">
          <OpenStatus hours={s.hours} />
          <span><Stars /> <span className="num">{s.rating.value}</span> on Google</span>
          <span><b className="num">{totalNew}</b> new projects listed</span>
        </div>
        <HeroSearch localities={s.localities} />
      </HeroSlides>

      <section className="section" aria-labelledby="np-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="np-title">New projects in Mira Road</h2>
              <p>Every project compared on carpet area, all-inclusive price and possession date.</p>
            </div>
            <Link className="text-link" href="/new-projects">View all {totalNew} new projects</Link>
          </div>
          {newProjects.length ? (
            <div className="pgrid">
              {newProjects.map((p) => <PropertyCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="empty"><h2>New projects are on the way</h2><p>We are adding this month's launches. Message us on WhatsApp for today's list.</p></div>
          )}
          {totalNew > HOME_LIMIT && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
              <Link className="btn" href="/new-projects">See all {totalNew} new projects</Link>
            </div>
          )}
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="cats-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="cats-title">Buying a ready flat, or renting?</h2>
              <p>Resale homes come with papers checked. Rentals come with the agreement and police verification handled.</p>
            </div>
          </div>
          <div className="cats">
            {([
              ["/new-projects", "New projects", "Launches and ready-possession towers", catalog.count("new"), "1486406146926-c627a92ad1ab"],
              ["/resale", "Resale flats", "Ready homes, papers verified", catalog.count("resale"), "1502672260266-1c1ef2d93688"],
              ["/rent", "Flats for rent", "Furnished and semi-furnished", catalog.count("rent"), "1554995207-c18c203602cb"],
            ] as const).map(([href, name, line, n, img]) => (
              <Link className="cat" href={href} key={href}>
                <div className="cat-media"><Pic src={unsplash(img)} alt="" widths={[480, 720, 960, 1280, 1600]} sizes="(max-width: 860px) 100vw, 33vw" /></div>
                <div className="cat-bar">
                  <div><h3>{name}</h3><p>{line}</p></div>
                  <b className="num">{n} listed</b>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="wrap why">
          <div>
            <h2 id="why-title">A neighbourhood office, not a listings portal</h2>
            <p>One office in Sheetal Nagar that knows the societies, the builders and the lanes of Mira Road.</p>
          </div>
          <ul className="why-list">
            {FEATURES.map((f) => (
              <li key={f.title}><I n={f.icon} /><h3>{f.title}</h3><p>{f.text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <PartnersMarquee partners={partners} />

      <section className="section section-ink" aria-labelledby="steps-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="steps-title">How buying with us works</h2>
              <p>The same four steps for a first 1 BHK or a move to something bigger.</p>
            </div>
          </div>
          <ol className="steps">
            {STEPS.map((st) => <li key={st.title}><h3>{st.title}</h3><p>{st.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="svc-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="svc-title">Everything from the first visit to the keys</h2>
              <p>Most clients come to us for one flat and stay for the loan, the agreement and the interiors.</p>
            </div>
            <Link className="text-link" href="/services">All services</Link>
          </div>
          <div className="svc-list">
            {SERVICES.map((x) => (
              <Link className="svc-row" key={x.key} href={`/services#${x.key}`}>
                <span className="ico"><I n={x.icon} /></span>
                <h3>{x.name}</h3>
                <p>{x.line}</p>
                <span className="go" aria-hidden="true"><I n="right" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="section-alt"><Reviews reviews={reviews} s={s} /></div>

      <section className="section" aria-labelledby="areas-title">
        <div className="wrap areas-wrap">
          <div>
            <h2 id="areas-title">Areas we cover</h2>
            <p>Which societies are well run, where the new towers are coming up, and which lanes flood in the monsoon. The things a listing website won't tell you.</p>
          </div>
          <div className="areas">
            {areas.map(([a, n]) => (
              <Link key={a} href={`/properties?locality=${encodeURIComponent(a)}`}>{a}<small>{n ? `${n} listed` : ""}</small></Link>
            ))}
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section section-alt" aria-labelledby="blog-title">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <h2 id="blog-title">From our blog</h2>
                <p>Plain-language answers to the questions families ask us every week.</p>
              </div>
              <Link className="text-link" href="/blog">All blog posts</Link>
            </div>
            <div className="posts">
              {posts.slice(0, 3).map((p) => (
                <article className="post" key={p.id}>
                  <div className="post-media">{p.cover_url ? <Pic src={p.cover_url} alt="" widths={[400, 640, 800, 1080, 1280]} sizes="(max-width: 600px) 100vw, 33vw" /> : <Placeholder label="" />}</div>
                  <div className="post-body">
                    <div className="post-meta">{p.tags[0] && <span className="topic">{p.tags[0]}</span>}<time dateTime={p.published_at || undefined}>{formatDate(p.published_at)}</time></div>
                    <h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3>
                    <p>{p.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <div>
            <h2 id="faq-title">Questions we hear every week</h2>
            <p>Still unsure? Message us on WhatsApp. We usually reply within the hour during office hours.</p>
          </div>
          <div className="faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}<span className="pm" aria-hidden="true"><I n="plus" /></span></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <VisitOffice s={s} />
      <Cta s={s} />

      <JsonLd data={faqSchema(FAQS as unknown as { q: string; a: string }[])} />
      <JsonLd data={listSchema(newProjects, "New projects in Mira Road", "/new-projects")} />
    </>
  );
}
