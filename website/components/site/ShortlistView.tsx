"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { shortlist, toast } from "@/lib/shortlist";
import { place, waLink } from "@/lib/format";
import { imgUrl } from "@/lib/img";
import { I, IconWA } from "../icons";

type Item = { slug: string; title: string; locality: string; price: string; category: string; image: string | null };

export function ShortlistView({ items, whatsapp }: { items: Item[]; whatsapp: string }) {
  const [slugs, setSlugs] = useState<string[] | null>(null);
  useEffect(() => {
    const f = () => setSlugs(shortlist.all());
    f();
    window.addEventListener("shortlist-change", f);
    return () => window.removeEventListener("shortlist-change", f);
  }, []);
  const bySlug = useMemo(() => new Map(items.map((i) => [i.slug, i])), [items]);
  if (slugs == null) return <div style={{ minHeight: 300 }} />;
  const saved = slugs.map((s) => bySlug.get(s)).filter(Boolean) as Item[];
  if (!saved.length)
    return (
      <div className="empty">
        <h2>Your shortlist is empty</h2>
        <p>Tap the heart on any property to save it here, then send the whole list to us in one message.</p>
        <div className="btns"><Link className="btn" href="/new-projects">Browse new projects</Link></div>
      </div>
    );
  const msg = `Hi Shine Properties, I'd like to visit these homes:\n${saved.map((s, i) => `${i + 1}. ${s.title} (${s.locality}), ${s.price}`).join("\n")}`;
  return (
    <>
      <div className="result-bar">
        <p><b className="num">{saved.length}</b> saved {saved.length === 1 ? "home" : "homes"}</p>
        <a className="btn btn-wa btn-sm" href={waLink(whatsapp, msg)} target="_blank" rel="noopener noreferrer"><IconWA /> Send list on WhatsApp</a>
      </div>
      <div className="pgrid">
        {saved.map((s) => (
          <article className="pcard" key={s.slug}>
            <div className="pcard-media">
              {s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl(s.image, 640)} alt="" loading="lazy" />
              ) : <div className="ph" />}
              <p className="pcard-price">{s.price}</p>
            </div>
            <button type="button" className="pcard-save" aria-pressed="true" aria-label={`Remove ${s.title} from shortlist`} onClick={() => { shortlist.toggle(s.slug); toast(`Removed "${s.title}"`); }}><I n="close" /></button>
            <div className="pcard-body" style={{ paddingBottom: 16 }}>
              <h3 className="pcard-title"><Link href={`/property/${s.slug}`}>{s.title}</Link></h3>
              <p className="pcard-loc"><I n="pin" />{place(s.locality)}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
