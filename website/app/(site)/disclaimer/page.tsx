import Link from "next/link";
import { getSettings } from "@/lib/data";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { JsonLd, PageHead } from "@/components/site/Blocks";

export const revalidate = 3600;

export const metadata = pageMeta({
  title: "Disclaimer",
  description: "How to read the property details, prices and photos on the Shine Properties website, and what to confirm before you book.",
  path: "/disclaimer",
});

export default async function Disclaimer() {
  const s = await getSettings();
  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "Disclaimer" }]} title="Disclaimer" lede="Please read this before you rely on anything shown on this website." />
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,48px)" }}>
        <div className="wrap">
          <div className="prose" style={{ maxWidth: "72ch" }}>
            <p>
              Shine Properties is a real estate agency in Mira Road East. This website shares information about properties to help you decide which homes to visit. It is not an offer, a contract or an advertisement by any builder, and nothing on it is a promise or a guarantee.
            </p>

            <h2>Property details are indicative</h2>
            <p>
              Prices, carpet areas, configurations, floor plans, amenities, specifications, payment plans, possession dates and availability are collected from builders, owners and public sources. They are indicative and can change at any time without notice. Prices may not include stamp duty, registration, GST, parking, maintenance, society charges or other costs unless clearly stated.
            </p>
            <p>
              Photos, videos, renders, walkthroughs and layouts may be artist's impressions or sample flats. Finished homes, fittings, views and surroundings can differ.
            </p>

            <h2>Check before you book</h2>
            <ul>
              <li>Confirm the price, carpet area, possession date and every other detail in writing with the builder or owner.</li>
              <li>Check the project's registration, approvals and completion timeline on the official <a href="https://maharera.maharashtra.gov.in" target="_blank" rel="noopener noreferrer">MahaRERA website</a>.</li>
              <li>Read the agreement for sale or the leave and licence agreement carefully, and take independent legal and financial advice before you pay any token or booking amount.</li>
            </ul>
            <p>
              Your agreement with the builder or owner is what binds you. If anything on this website differs from that agreement or from MahaRERA records, the agreement and the MahaRERA records apply.
            </p>

            <h2>Our role</h2>
            <p>
              We introduce buyers and tenants to properties and help with visits, paperwork, home loans and registration. The builder or owner is responsible for the property, its title, its approvals and its delivery. Shine Properties is not responsible for any delay, change, defect or loss arising from decisions made only on the basis of this website.
            </p>
            <p>
              Home loan, budget and cost figures on this website are estimates. Banks decide loan amounts, rates and eligibility.
            </p>

            <h2>Trademarks and third-party links</h2>
            <p>
              Project names, builder names and logos belong to their owners and are shown only to identify the projects. Links to other websites are for convenience; we do not control their content.
            </p>

            <h2>Your enquiries</h2>
            <p>
              When you call, message us on WhatsApp or submit a form, we use your details only to reply about properties and services you asked about. We do not sell your details.
            </p>

            <h2>Questions</h2>
            <p>
              If something on this website looks wrong or out of date, please tell us on <a href={`tel:${s.contact.phone}`}>{s.contact.phoneDisplay}</a> or <a href={`mailto:${s.contact.email}`}>{s.contact.email}</a>, or <Link href="/contact">contact our office</Link>.
            </p>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Disclaimer", path: "/disclaimer" }])} />
    </>
  );
}
