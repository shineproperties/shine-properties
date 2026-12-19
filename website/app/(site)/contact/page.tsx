import { getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { HoursTable, JsonLd, PageHead } from "@/components/site/Blocks";
import { ContactForm } from "@/components/site/ContactForm";
import { OpenStatus } from "@/components/site/OpenStatus";
import { Social } from "@/components/icons";

export const revalidate = 3600;

export const metadata = pageMeta({
  title: "Contact Shine Properties · Sheetal Nagar, Mira Road East",
  description: "Call, WhatsApp or visit Shine Properties in Sheetal Nagar, Mira Road East. Open Tuesday to Sunday, 10 AM to 8 PM. Tell us what you're looking for.",
  path: "/contact",
});

export default async function Contact() {
  const s = await getSettings();
  const form = s.contact.requirementsForm;
  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "Contact" }]} title="Tell us what you're looking for" lede={form ? "Submit your requirements below and our team will get back to you, usually the same day." : "Fill this in and WhatsApp opens with your message ready to send. We usually reply the same day."} />
      <section className="results" style={{ minHeight: 0 }}>
        <div className="wrap contact-grid">
          {form ? (
            <div className="crm-wrap">
              <iframe className="crm-frame" src={form} title="Submit your requirements to Shine Properties" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
              <p className="dnote">Form not loading? <a className="text-link" href={form} target="_blank" rel="noopener noreferrer">Open it in a new tab</a>.</p>
            </div>
          ) : (
            <ContactForm whatsapp={s.contact.whatsapp} email={s.contact.email} />
          )}
          <div className="panel panel-alt">
            <ul className="contact-list">
              <li><p className="k">Call</p><a className="v num" href={`tel:${s.contact.phone}`}>{s.contact.phoneDisplay}</a></li>
              <li><p className="k">WhatsApp</p><a className="v num" href={`https://wa.me/${s.contact.whatsapp}`} target="_blank" rel="noopener noreferrer">+{s.contact.whatsapp.replace(/^91/, "91 ")}</a></li>
              <li><p className="k">Email</p><a className="v" href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
              <li><p className="k">Office</p><p>{s.contact.address}</p><a className="text-link" style={{ marginTop: 8 }} href={s.contact.directions} target="_blank" rel="noopener noreferrer">Get directions</a></li>
              <li><p className="k">Hours</p><div style={{ margin: "4px 0 8px" }}><OpenStatus hours={s.hours} /></div><HoursTable s={s} /></li>
              <li><p className="k">Follow us</p><div className="socials">{s.socials.map((x) => <a key={x.key} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`Shine Properties on ${x.name}`}><Social k={x.key} /></a>)}</div></li>
            </ul>
          </div>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: "clamp(48px,6vw,96px)" }}>
        {s.contact.mapsEmbed && <iframe className="map-frame" style={{ height: 420, borderRadius: 10 }} src={s.contact.mapsEmbed} title="Map of the Shine Properties office in Sheetal Nagar, Mira Road East" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
      </section>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
    </>
  );
}
