import Link from "next/link";
import type { Partner, Settings } from "@/lib/types";
import { I, IconWA, Social } from "../icons";
import { Logo } from "./Logo";
import { NavMenu } from "./NavMenu";
import { ShortlistLink } from "./ShortlistLink";
import { waLink } from "@/lib/format";
import { Pic } from "./Pic";

/** Repeats items until one copy is wider than any screen, then renders two copies and slides by -50% for a seamless loop. */
function loop<T>(items: T[], minCount: number): T[] {
  const reps = Math.max(1, Math.ceil(minCount / Math.max(1, items.length)));
  return Array.from({ length: reps }, () => items).flat();
}

export function TopMarquee({ s }: { s: Settings }) {
  const items = s.marquee.items.filter((i) => i.text.trim());
  if (!s.marquee.enabled || !items.length) return null;
  const group = loop(items, 8);
  // Duration = estimated width ÷ speed (px per second), so the speed setting feels the same with any amount of text.
  const width = group.reduce((w, it) => w + it.text.length * 7.5 + 56, 0);
  const dur = Math.max(12, Math.round(width / Math.max(10, s.marquee.speed)));
  const Group = ({ hidden }: { hidden?: boolean }) => (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      {group.map((it, i) =>
        it.link ? (
          <Link key={i} className="ticker-item" href={it.link} tabIndex={hidden ? -1 : undefined} prefetch={false}>{it.text}</Link>
        ) : (
          <span key={i} className="ticker-item">{it.text}</span>
        )
      )}
    </div>
  );
  return (
    <div className="ticker" role="region" aria-label="Announcements">
      <div className="ticker-track" style={{ ["--dur" as string]: `${dur}s` }}>
        <Group />
        <Group hidden />
      </div>
    </div>
  );
}

export function Header({ s, counts }: { s: Settings; counts: { new: number; resale: number; rent: number; all: number } }) {
  return (
    <header className="site-header" id="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label={s.brand?.logo && !s.brand.showName ? "Shine Properties home" : undefined}>
          <Logo s={s} />
        </Link>
        <NavMenu counts={counts} />
        <div className="header-actions">
          <ShortlistLink />
          <a className="btn btn-sun header-call" href={`tel:${s.contact.phone}`} aria-label={`Call ${s.contact.phoneDisplay}`}>
            <I n="phone" /> <span className="label num">{s.contact.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

export function Footer({ s }: { s: Settings }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand" aria-label={s.brand?.logo && !s.brand.showName ? "Shine Properties home" : undefined}>
            <Logo s={s} dark />
          </Link>
          <p>{s.contact.address}</p>
          {s.rera && <p>MahaRERA agent registration: <strong style={{ color: "#fff" }}>{s.rera}</strong></p>}
          <div className="socials">
            {s.socials.map((x) => (
              <a key={x.key} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`Shine Properties on ${x.name}`}><Social k={x.key} /></a>
            ))}
          </div>
        </div>
        <nav aria-label="Properties">
          <h3>Properties</h3>
          <ul>
            <li><Link href="/new-projects">New projects</Link></li>
            <li><Link href="/resale">Resale flats</Link></li>
            <li><Link href="/rent">Flats for rent</Link></li>
            <li><Link href="/properties">All properties</Link></li>
            <li><Link href="/shortlist">My shortlist</Link></li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h3>Company</h3>
          <ul>
            <li><Link href="/about">About us</Link></li>
            <li><Link href="/services">Services</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/disclaimer">Disclaimer</Link></li>
          </ul>
        </nav>
        <div>
          <h3>Talk to us</h3>
          <ul>
            <li><a href={`tel:${s.contact.phone}`} className="num">{s.contact.phoneDisplay}</a></li>
            <li><a href={waLink(s.contact.whatsapp, "Hi Shine Properties, I have a property enquiry.")} target="_blank" rel="noopener noreferrer">WhatsApp us</a></li>
            <li><a href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
            {s.contact.requirementsForm && <li><a href={s.contact.requirementsForm} target="_blank" rel="noopener noreferrer">Submit your requirements</a></li>}
            <li>Tuesday to Sunday, 10 AM to 8 PM<br />Closed on Mondays</li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>
          © {new Date().getFullYear()} Shine Properties · www.shineproperties.in. Project details, prices and photos are indicative and can change without notice; they are not an offer. Please confirm everything with the builder and the MahaRERA website before you book.{" "}
          <Link href="/disclaimer">Read the full disclaimer</Link>.
        </p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}

export function FloatingActions({ s }: { s: Settings }) {
  const msg = "Hi Shine Properties, I have a property enquiry.";
  return (
    <>
      <a className="wa-fab" href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener noreferrer" title="Chat with Shine Properties on WhatsApp">
        <IconWA /> <span>WhatsApp us</span>
      </a>
      <nav className="action-bar" aria-label="Quick contact">
        <a href={`tel:${s.contact.phone}`}><I n="phone" /> Call</a>
        <a className="wa" href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener noreferrer"><IconWA /> WhatsApp</a>
      </nav>
    </>
  );
}

/** Initials used as a neutral mark until the real logo is uploaded in the admin. */
const initials = (name: string) => name.split(/\s+/).filter((w) => !/^(group|spaces|realty|developers?|builders?|infra)$/i.test(w)).slice(0, 2).map((w) => (/^[A-Z]{2,3}$/.test(w) ? w : w[0])).join("").slice(0, 3).toUpperCase() || name[0];

export function PartnersMarquee({ partners }: { partners: Partner[] }) {
  if (!partners.length) return null;
  const group = loop(partners, 14);
  const G = ({ hidden }: { hidden?: boolean }) => (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      {group.map((p, i) => (
        <div className="partner" key={`${p.id}-${i}`}>
          {p.logo_url ? (
            <Pic src={p.logo_url} alt={hidden ? "" : `${p.name} logo`} widths={[240, 400, 600]} sizes="200px" width={200} height={72} />
          ) : (
            <>
              <span className="partner-mark" aria-hidden="true">{initials(p.name)}</span>
              <span className="partner-name">{p.name}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
  return (
    <section className="partners" aria-labelledby="partners-title">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <h2 id="partners-title">Builders and developers we work with</h2>
            <p>We compare projects from Mira Road's established builders, so you see the full picture before you book.</p>
          </div>
        </div>
      </div>
      <div className="partners-viewport">
        <div className="partners-track" style={{ ["--dur" as string]: `${group.length * 5}s` }}>
          <G /><G hidden />
        </div>
      </div>
    </section>
  );
}
