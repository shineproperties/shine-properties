import { safeHref, safeMapEmbed } from "@/lib/safe-url";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalog, getSettings } from "@/lib/data";
import { CATEGORY_META, DEMO } from "@/lib/config";
import { areaText, bhkText, inr, place, priceText, waLink } from "@/lib/format";
import { abs, breadcrumbSchema, pageMeta, propertySchema } from "@/lib/seo";
import type { Fact } from "@/lib/types";
import { imgUrl } from "@/lib/img";
import { Gallery } from "@/components/site/Gallery";
import { Placeholder } from "@/components/site/Pic";
import { SimilarHomes } from "@/components/site/SimilarHomes";
import { SaveButton } from "@/components/site/SaveButton";
import { PromoBanner } from "@/components/site/PromoBanner";
import { JsonLd, Trail } from "@/components/site/Blocks";
import { BrandMark, I, IconWA } from "@/components/icons";

export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

/** Only rows with something in them. */
const filled = <T extends object>(xs: T[] | undefined) => (xs || []).filter((r) => Object.values(r).some((v) => String(v ?? "").trim()));

/** YouTube link → privacy-friendly embed URL. Anything else → null (not shown). */
function youtubeEmbed(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id = "";
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com" || host === "youtube-nocookie.com") id = u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop() || "";
    return /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch { return null; }
}

function FactTable({ rows, head }: { rows: Fact[]; head?: [string, string] }) {
  return (
    <div className="dtable-wrap">
      <table className="dtable">
        {head && <thead><tr><th scope="col">{head[0]}</th><th scope="col">{head[1]}</th></tr></thead>}
        <tbody>{rows.map((r, i) => <tr key={i}><th scope="row">{r.label}</th><td>{r.value}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

// Pre-build every published property at deploy time → instant first load.
export async function generateStaticParams() {
  try {
    const c = await getCatalog();
    return c.all.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getCatalog()).get(slug);
  if (!p) return { title: "Property not found", robots: { index: false } };
  const what = [bhkText(p), CATEGORY_META[p.category].label.toLowerCase()].filter(Boolean).join(" ");
  return pageMeta({
    title: p.seo_title || `${p.title}, ${p.locality} — ${priceText(p)}`,
    description:
      p.seo_description ||
      `${p.title}: ${what} in ${place(p.locality)}. ${areaText(p) ? `Carpet ${areaText(p)}. ` : ""}${priceText(p)}. Enquire on WhatsApp with Shine Properties.`,
    path: `/property/${p.slug}`,
    image: p.images[0] ? imgUrl(p.images[0].url, 1200) : undefined,
  });
}

export default async function PropertyPage({ params }: Props) {
  const { slug } = await params;
  const [catalog, s] = await Promise.all([getCatalog(), getSettings()]);
  const p = catalog.get(slug);
  if (!p) notFound();

  const meta = CATEGORY_META[p.category];
  const similar = catalog.similar(p, 12);
  const isRent = p.category === "rent";
  const msg = `Hi Shine Properties, I'm interested in "${p.title}" (${p.locality}, ${priceText(p)}${isRent ? "/month" : ""}). Please share details and visit timings.\n${abs(`/property/${p.slug}`)}`;

  const facts: [string, string | null | undefined][] = [
    ["Configuration", bhkText(p)],
    ["Carpet area", areaText(p)],
    [p.category === "new" ? "Possession" : "Building age", p.category === "new" ? p.possession : p.age],
    ["Developer", p.builder],
    ["MahaRERA no.", p.rera],
    ["Floor", p.floor],
    ["Furnishing", p.furnishing],
    ["Parking", p.parking],
    ["Facing", p.facing],
    ["Deposit", isRent && p.deposit ? inr(p.deposit, false) : null],
  ];

  const d = p.details || {};
  for (const f of filled(d.facts)) facts.push([f.label, f.value]);
  const visible = facts.filter(([k, v]) => k && v);

  // Each optional section exists only when the agent filled it in.
  const units = filled(d.units);
  const plans = filled(d.floorPlans).filter((x) => x.image);
  const nearby = filled(d.nearby);
  const specs = filled(d.specs);
  const plan = filled(d.paymentPlan);
  const video = youtubeEmbed(d.video);
  const brochure = d.brochure ? safeHref(d.brochure, "") : "";
  const showRera = p.category === "new" && !!p.rera;

  const tabs: [string, string][] = [
    ["overview", "Overview"],
    ...(units.length ? [["prices", "Price list"] as [string, string]] : []),
    ...(plans.length ? [["floor-plans", "Floor plans"] as [string, string]] : []),
    ...(p.amenities.length ? [["amenities", "Amenities"] as [string, string]] : []),
    ...(specs.length ? [["specifications", "Specifications"] as [string, string]] : []),
    ["location", "Location"],
    ...(d.masterPlan ? [["master-plan", "Master plan"] as [string, string]] : []),
    ...(video ? [["video", "Video"] as [string, string]] : []),
    ...(plan.length ? [["payment", "Payment plan"] as [string, string]] : []),
    ...(showRera ? [["rera", "RERA"] as [string, string]] : []),
  ];
  return (
    <>
      <div className="detail">
        <div className="wrap detail-head">
          <Trail items={[{ name: "Home", href: "/" }, { name: meta.plural, href: meta.path }, { name: p.title }]} />
          <div className="detail-title">
            <div>
              <div className="pcard-tags" style={{ position: "static" }}>
                <span className={p.category === "new" ? "tag tag-ink" : p.category === "rent" ? "tag tag-mangrove" : "tag tag-line"}>{meta.label}</span>
                {p.possession === "Ready to move" && <span className="tag tag-ready">Ready to move</span>}
                {DEMO && <span className="tag tag-line">Sample listing</span>}
              </div>
              <h1>{p.title}</h1>
              <p className="detail-loc"><I n="pin" /> {p.address || place(p.locality)}</p>
            </div>
            <div className="price-board">
              <strong>{priceText(p)}</strong>
              <span>{isRent ? "per month" : p.category === "new" ? "Starting price" : "Asking price, negotiable"}</span>
            </div>
          </div>
        </div>

        <div className="wrap">
          {p.images.length ? (
            <Gallery images={p.images} title={p.title} />
          ) : (
            <div className="gallery-empty"><Placeholder label="Photos on request. Ask us on WhatsApp." /></div>
          )}
        </div>

        <div className="wrap detail-grid">
          <div style={{ minWidth: 0 }}>
            {tabs.length > 2 && (
              <nav className="dtabs" aria-label="Sections on this page">
                {tabs.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
              </nav>
            )}

            <section id="overview" className="dsec">
              {visible.length > 0 && <dl className="specs">{visible.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              {p.description.trim() && (
                <div className="block">
                  <h2>About this {p.category === "new" ? "project" : "home"}</h2>
                  {p.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
                </div>
              )}
              {p.highlights.length > 0 && (
                <div className="block">
                  <h2>Highlights</h2>
                  <ul className="ticks">{p.highlights.map((h) => <li key={h}><I n="check" /><span>{h}</span></li>)}</ul>
                </div>
              )}
            </section>

            {units.length > 0 && (
              <section id="prices" className="block dsec">
                <h2>Price list</h2>
                <div className="dtable-wrap">
                  <table className="dtable">
                    <thead><tr><th scope="col">Home type</th><th scope="col">Carpet area</th><th scope="col">Price</th></tr></thead>
                    <tbody>{units.map((u, i) => <tr key={i}><th scope="row">{u.type}</th><td>{u.size || "—"}</td><td>{u.price || "On request"}</td></tr>)}</tbody>
                  </table>
                </div>
                <p className="dnote">Prices change often. Ask us for the latest all-inclusive cost sheet.</p>
              </section>
            )}

            {plans.length > 0 && (
              <section id="floor-plans" className="block dsec">
                <h2>Floor plans</h2>
                <div className="fplans">
                  {plans.map((f, i) => (
                    <a key={i} className="fplan" href={imgUrl(f.image, 2000)} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl(f.image, 1280)} alt={f.title ? `Floor plan: ${f.title}` : `Floor plan ${i + 1}`} loading="lazy" />
                      {f.title && <span>{f.title}</span>}
                    </a>
                  ))}
                </div>
              </section>
            )}

            {p.amenities.length > 0 && (
              <section id="amenities" className="block dsec">
                <h2>Amenities</h2>
                <ul className="amen">{p.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
              </section>
            )}

            {specs.length > 0 && (
              <section id="specifications" className="block dsec">
                <h2>Specifications</h2>
                <FactTable rows={specs} />
              </section>
            )}

            <section id="location" className="block dsec">
              <h2>Location</h2>
              {p.address && <p className="dloc"><I n="pin" /> {p.address}</p>}
              {nearby.length > 0 && (
                <ul className="near">{nearby.map((n, i) => <li key={i}><span>{n.label}</span><b>{n.value}</b></li>)}</ul>
              )}
              <iframe
                className="map-frame"
                src={safeMapEmbed(p.map_url) || `https://www.google.com/maps?q=${encodeURIComponent(`${p.title}, ${p.locality}, Mira Road East, Maharashtra`)}&output=embed`}
                title={`Map of ${p.title}, ${p.locality}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </section>

            {d.masterPlan && (
              <section id="master-plan" className="block dsec">
                <h2>Master plan</h2>
                <a className="mplan" href={imgUrl(d.masterPlan, 2400)} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl(d.masterPlan, 2000)} alt={`Master plan of ${p.title}`} loading="lazy" />
                </a>
              </section>
            )}

            {video && (
              <section id="video" className="block dsec">
                <h2>Video</h2>
                <div className="dvideo">
                  <iframe src={video} title={`${p.title} video`} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                </div>
              </section>
            )}

            {plan.length > 0 && (
              <section id="payment" className="block dsec">
                <h2>Payment plan</h2>
                <FactTable rows={plan} head={["Stage", "Amount"]} />
              </section>
            )}

            {showRera && (
              <section id="rera" className="block dsec">
                <h2>MahaRERA and possession</h2>
                <dl className="specs drera">
                  <div><dt>MahaRERA no.</dt><dd>{p.rera}</dd></div>
                  {p.possession && <div><dt>Possession</dt><dd>{p.possession}</dd></div>}
                </dl>
                <p className="dnote">Check the registration on the <a className="text-link" href="https://maharera.maharashtra.gov.in/" target="_blank" rel="noopener noreferrer">MahaRERA website</a>.</p>
              </section>
            )}

            <div className="block">
              <h2>What we check before you decide</h2>
              <ul className="ticks">
                {["Exact carpet area, not just built-up", "All-inclusive price with stamp duty and registration", "Society maintenance and transfer charges", "Title and ownership documents", "MahaRERA details, where they apply"].map((t) => (
                  <li key={t}><I n="check" /><span>{t}</span></li>
                ))}
              </ul>
              <p className="dnote">Details, prices and photos on this page are indicative and can change. Please confirm them with the builder or owner and on MahaRERA before you book. <Link className="text-link" href="/disclaimer">Read the disclaimer</Link>.</p>
            </div>

          </div>

          <div className="detail-side">
          <aside className="enquire" aria-label="Enquire about this property">
            <div className="enquire-top">
              <strong>{priceText(p)}</strong>
              <span>{isRent ? "per month. Deposit and brokerage shared on call." : "Ask for the all-inclusive cost sheet and floor plans."}</span>
            </div>
            <div className="enquire-body">
              <a className="btn btn-wa btn-block" href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener noreferrer"><IconWA /> Enquire on WhatsApp</a>
              <a className="btn btn-block" href={`tel:${s.contact.phone}`}><I n="phone" /> Call {s.contact.phoneDisplay}</a>
              {brochure && brochure !== "#" && <a className="btn btn-block" href={brochure} target="_blank" rel="noopener noreferrer" download><I n="download" /> Download brochure</a>}
              <SaveButton slug={p.slug} title={p.title} variant="button" />
              <div className="enquire-agent">
                {s.brand?.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="brand-logo" src={imgUrl(s.brand.logo, 200)} alt="" width={88} height={44} style={{ maxWidth: 88 }} />
                ) : <BrandMark />}
                <div><strong>Shine Properties</strong><span>Sheetal Nagar, Mira Road East. Rated {s.rating.value} on Google.</span></div>
              </div>
            </div>
          </aside>
          {p.category === "new" && <PromoBanner promo={s.promo} />}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="section section-alt">
          <div className="wrap">
            <div className="sec-head">
              <div><h2>Similar homes</h2><p>Close in area, size or budget.</p></div>
              <Link className="text-link" href={meta.path}>All {meta.plural.toLowerCase()}</Link>
            </div>
            <SimilarHomes pool={similar} show={4} />
          </div>
        </section>
      )}

      <JsonLd data={propertySchema(p)} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: meta.plural, path: meta.path }, { name: p.title, path: `/property/${p.slug}` }])} />
    </>
  );
}
