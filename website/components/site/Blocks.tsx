import Link from "next/link";
import type { Review, Settings } from "@/lib/types";
import { jsonLd, waLink } from "@/lib/format";
import { DEMO } from "@/lib/config";
import { I, IconWA } from "../icons";
import { OpenStatus } from "./OpenStatus";
import { BackButton } from "./BackButton";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

/** Back button + breadcrumbs, used at the top of every inner page. */
export function Trail({ items, back }: { items: { name: string; href?: string }[]; back?: string }) {
  const parent = back ?? [...items].reverse().find((i) => i.href)?.href ?? "/";
  return (
    <div className="trail">
      <BackButton fallback={parent} />
      <nav className="crumbs" aria-label="Breadcrumb">
        {items.map((it, i) => (
          <span key={i} style={{ display: "contents" }}>
            {i > 0 && <span className="sep" aria-hidden="true">/</span>}
            {it.href ? <Link href={it.href}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}
          </span>
        ))}
      </nav>
    </div>
  );
}

/** Same band on every inner page, with a fixed height so switching pages never shifts the layout. */
export function PageHead({ trail, title, lede, children }: { trail: { name: string; href?: string }[]; title: string; lede?: string; children?: React.ReactNode }) {
  return (
    <section className="page-head">
      <div className={`wrap page-head-inner${children ? "" : " no-tabs"}`}>
        <Trail items={trail} />
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export const Stars = ({ n = 5 }: { n?: number }) => (
  <span className="stars" role="img" aria-label={`${n} out of 5 stars`}>
    {Array.from({ length: n }, (_, i) => <I key={i} n="star" className="i i-fill" />)}
  </span>
);

export function Reviews({ reviews, s }: { reviews: Review[]; s: Settings }) {
  if (!reviews.length) return null;
  return (
    <section className="section" aria-labelledby="rv-title">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <h2 id="rv-title">What our clients say</h2>
            <p>Reviews from families who bought, sold and rented through our office.</p>
          </div>
        </div>
        <div className="reviews">
          <div className="rating-card">
            <span className="big num">{s.rating.value}</span>
            <Stars />
            <p>Average rating on Google{s.rating.count ? ` from ${s.rating.count} reviews` : ""}.</p>
            <a className="btn btn-sun btn-block" href={s.contact.reviewsUrl} target="_blank" rel="noopener noreferrer">Read reviews on Google</a>
            <a className="btn btn-on-ink btn-block" href={s.contact.writeReviewUrl} target="_blank" rel="noopener noreferrer">Write a review</a>
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="review-rail" tabIndex={0} aria-label="Client reviews. Scroll sideways for more.">
              {reviews.map((r) => {
                const name = r.name.replace(/^Sample review · /, "");
                return (
                  <figure className="review" key={r.id}>
                    <Stars n={r.rating} />
                    <blockquote>{r.text}</blockquote>
                    <figcaption>
                      <span className="avatar" aria-hidden="true">{name.charAt(0)}</span>
                      <div><strong>{name}</strong><small>{r.source}{r.review_date ? `, ${new Date(r.review_date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}` : ""}</small></div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            {DEMO && <p className="note">These are sample reviews. Add real Google reviews from the admin panel.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Cta({ s, title = "Not seeing the right home yet?", text = "Many homes never reach the internet. Send us your requirement and we'll call you back with what's available this week." }: { s: Settings; title?: string; text?: string }) {
  return (
    <section className="cta-band">
      <div className="wrap cta-inner">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className="btns">
          <a className="btn btn-wa" href={waLink(s.contact.whatsapp, "Hi Shine Properties, I am looking for a home in Mira Road. ")} target="_blank" rel="noopener noreferrer"><IconWA /> WhatsApp us</a>
          <Link className="btn btn-on-ink" href="/contact">Send your requirement</Link>
        </div>
      </div>
    </section>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const fmtH = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;

export function HoursTable({ s }: { s: Settings }) {
  return (
    <table className="hours">
      <caption className="sr-only">Office hours</caption>
      <tbody>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const h = s.hours[String(d)];
          return (
            <tr key={d} data-day={d}>
              <td>{DAYS[d]}</td>
              <td>{h ? `${fmtH(h[0])} to ${fmtH(h[1])}` : "Closed"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function VisitOffice({ s }: { s: Settings }) {
  return (
    <section className="section" aria-labelledby="visit-title">
      <div className="wrap">
        <div className="visit">
          <div className="visit-info">
            <h2 id="visit-title">Visit our office in Sheetal Nagar</h2>
            <address>{s.contact.address}</address>
            <OpenStatus hours={s.hours} />
            <HoursTable s={s} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a className="btn" href={s.contact.directions} target="_blank" rel="noopener noreferrer"><I n="pin" /> Get directions</a>
              <a className="btn btn-outline" href={`tel:${s.contact.phone}`}><I n="phone" /> Call us</a>
            </div>
          </div>
          {s.contact.mapsEmbed && <iframe className="map-frame" src={s.contact.mapsEmbed} title="Map of the Shine Properties office in Sheetal Nagar, Mira Road East" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
        </div>
      </div>
    </section>
  );
}
