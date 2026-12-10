import { getCatalog, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { priceText } from "@/lib/format";
import { PageHead } from "@/components/site/Blocks";
import { ShortlistView } from "@/components/site/ShortlistView";

export const revalidate = 3600;
export const metadata = pageMeta({ title: "My shortlist", description: "Homes you saved on Shine Properties.", path: "/shortlist", noindex: true });

export default async function Shortlist() {
  const [catalog, s] = await Promise.all([getCatalog(), getSettings()]);
  const items = catalog.all.map((p) => ({ slug: p.slug, title: p.title, locality: p.locality, price: priceText(p), category: p.category, image: p.images[0]?.url || null }));
  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: "My shortlist" }]} title="Your shortlist" lede="Homes you saved on this device. Send the list to us on WhatsApp and we'll arrange visits." />
      <section className="results"><div className="wrap"><ShortlistView items={items} whatsapp={s.contact.whatsapp} /></div></section>
    </>
  );
}
