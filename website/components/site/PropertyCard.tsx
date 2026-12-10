import Link from "next/link";
import type { Property } from "@/lib/types";
import { bhkText, place, priceText } from "@/lib/format";
import { CATEGORY_META, DEMO } from "@/lib/config";
import { Pic, Placeholder } from "./Pic";
import { SaveButton } from "./SaveButton";
import { I } from "../icons";

/** Three facts per card, always in the same slots so every card lines up. */
function specs(p: Property): [string, string][] {
  const carpet = p.carpet_min ? (p.carpet_max && p.carpet_max !== p.carpet_min ? `${p.carpet_min}–${p.carpet_max}` : String(p.carpet_min)) : "—";
  const third: [string, string] =
    p.category === "new" ? ["Possession", p.possession === "Ready to move" ? "Ready" : p.possession || "—"]
    : p.category === "rent" ? ["Furnishing", (p.furnishing || "—").replace("Semi-furnished", "Semi")]
    : ["Floor", p.floor?.replace(/ of \d+$/, "") || "—"];
  return [["Size", bhkText(p) || "—"], ["Carpet, sq ft", carpet], third];
}

export function PropertyCard({ p, priority = false }: { p: Property; priority?: boolean }) {
  const cover = p.images[0];
  const tagClass = p.category === "new" ? "tag tag-ink" : p.category === "rent" ? "tag tag-mangrove" : "tag";
  return (
    <article className="pcard">
      <div className="pcard-media">
        {cover ? <Pic src={cover.url} alt={cover.alt || `${p.title}, ${p.locality}`} priority={priority} /> : <Placeholder />}
        <div className="pcard-tags">
          <span className={tagClass}>{CATEGORY_META[p.category].label}</span>
          {p.possession === "Ready to move" && <span className="tag tag-ready">Ready to move</span>}
          {DEMO && <span className="tag">Sample</span>}
        </div>
        <p className="pcard-price">
          {priceText(p)}{p.category === "rent" && p.price ? <small> /month</small> : null}
        </p>
        {p.images.length > 1 && <span className="pcard-count"><I n="photo" />{p.images.length}</span>}
      </div>
      <SaveButton slug={p.slug} title={p.title} />
      <div className="pcard-body">
        <h3 className="pcard-title"><Link href={`/property/${p.slug}`} prefetch={false}>{p.title}</Link></h3>
        <p className="pcard-loc"><I n="pin" />{place(p.locality)}</p>
        <dl className="pcard-specs">
          {specs(p).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </article>
  );
}
