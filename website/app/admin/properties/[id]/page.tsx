"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Area, Box, ImagesEditor, Lines, Loading, SaveBar, Seg, Select, SingleImage, Switch, Text, useAdmin, useLoad, useUnsaved } from "@/components/admin/ui";
import { I } from "@/components/icons";
import { inr, priceText, slugify } from "@/lib/format";
import type { Category, Fact, Property, PropertyDetails, Settings } from "@/lib/types";
import { FileField, RowsEditor } from "@/components/admin/RowsEditor";

/** Drops empty rows so untouched sections stay hidden on the website. */
function cleanDetails(d: PropertyDetails): PropertyDetails {
  const full = (r: Record<string, string>) => Object.values(r).some((v) => (v || "").trim());
  const out: PropertyDetails = {};
  for (const [k, v] of Object.entries(d || {})) {
    if (Array.isArray(v)) {
      const rows = (v as any[]).map((r) => (typeof r === "string" ? r.trim() : r)).filter((r) => (typeof r === "string" ? r : full(r)));
      if (rows.length) (out as any)[k] = rows;
    } else if (typeof v === "string" && v.trim()) (out as any)[k] = v.trim();
  }
  return out;
}

const AMENITIES = ["Swimming pool", "Gymnasium", "Clubhouse", "Podium garden", "Children's play area", "Jogging track", "Lift", "24×7 security", "CCTV", "Power backup", "Covered parking", "Multi-level parking", "Intercom", "Fire safety", "Rainwater harvesting", "Gated society", "Water storage", "Indoor games", "Senior citizen area", "Party hall"];

const blank = (): Property => ({
  id: "new", slug: "", title: "", category: "new", status: "published", featured: false, sort_order: 0,
  price: null, price_max: null, price_label: null, deposit: null, bhk_min: 2, bhk_max: 2, configurations: null,
  carpet_min: null, carpet_max: null, locality: "Mira Road East", address: null, builder: null, possession: null, rera: null,
  furnishing: null, floor: null, age: null, parking: null, facing: null, description: "", highlights: [], amenities: [],
  images: [], map_url: null, seo_title: null, seo_description: null, details: {}, created_at: "", updated_at: "",
});

/** "85,00,000" or "85 lakh" style input → 8500000. Empty → null. */
const num = (v: string) => {
  const t = v.trim().toLowerCase();
  if (!t) return null;
  const n = Number(t.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  if (/cr/.test(t)) return Math.round(n * 1e7);
  if (/(lakh|lac|l\b)/.test(t)) return Math.round(n * 1e5);
  return Math.round(n);
};

type Errs = Partial<Record<"title" | "price" | "price_max" | "carpet" | "bhk", string>>;

export default function PropertyEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { s, notify, confirm } = useAdmin();
  const { data, err } = useLoad(async () => {
    const [row, settings, all] = await Promise.all([isNew ? Promise.resolve(blank()) : s.get<Property>("properties", id), s.settings(), s.list<Property>("properties")]);
    return { row, settings, slugs: new Set(all.filter((p) => p.id !== id).map((p) => p.slug)) };
  }, [id]);
  const [p, setP] = useState<Property | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [errs, setErrs] = useState<Errs>({});
  useUnsaved(dirty);

  useEffect(() => { if (data?.row) setP({ ...data.row, details: data.row.details || {} }); }, [data]);

  if (err) return <div className="adm-body"><div className="err-box"><I n="alert" />{err}</div></div>;
  if (data && !data.row) return <div className="adm-body"><div className="box empty-box"><strong>This property no longer exists</strong><Link className="abtn" href="/admin/properties">Back to properties</Link></div></div>;
  if (!p || !data) return <div className="adm-body"><Loading rows={5} /></div>;

  const settings = data.settings as Settings;
  const set = <K extends keyof Property>(k: K, v: Property[K]) => { setP((x) => ({ ...x!, [k]: v })); setDirty(true); };
  const cat = p.category;
  const d = p.details || {};
  const setD = <K extends keyof PropertyDetails>(k: K, v: PropertyDetails[K]) => set("details", { ...d, [k]: v });
  const factCols = (a: string, b: string, pa: string, pb: string) => [
    { key: "label" as const, label: a, placeholder: pa },
    { key: "value" as const, label: b, placeholder: pb },
  ];

  function validate(x: Property): Errs {
    const e: Errs = {};
    if (!x.title.trim()) e.title = "Add a title, for example the project name.";
    if (!x.price && !x.price_label) e.price = "Add a price, or write a price label such as Price on request.";
    if (x.price && x.price_max && x.price_max < x.price) e.price_max = "The 'up to' price should be higher than the starting price.";
    if (x.carpet_min && x.carpet_max && x.carpet_max < x.carpet_min) e.carpet = "The 'to' area should be larger than the 'from' area.";
    if (x.bhk_min && x.bhk_max && x.bhk_max < x.bhk_min) e.bhk = "'Bedrooms to' should be the same or more than 'Bedrooms from'.";
    return e;
  }

  async function save(status?: Property["status"]) {
    const next = { ...p!, status: status || p!.status, details: cleanDetails(p!.details || {}) };
    const e = validate(next);
    setErrs(e);
    if (Object.keys(e).length) {
      notify("Please fix the highlighted fields.", true);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setSaving(true);
    let slug = slugify(next.slug || `${next.title} ${next.locality}`) || `property-${Date.now().toString(36)}`;
    const base = slug; let n = 2;
    while (data!.slugs.has(slug)) slug = `${base}-${n++}`;
    try {
      const saved = await s.save<Property>("properties", { ...next, slug });
      setDirty(false);
      notify(isNew ? "Property added. It's on the website now." : saved.status === "published" ? "Saved. The website updates in a few seconds." : "Saved as hidden. It won't show on the website.");
      if (isNew) router.replace(`/admin/properties/${saved.id}`);
      else setP(saved);
    } catch (e: any) { notify(e.message, true); }
    setSaving(false);
  }

  async function remove() {
    if (!(await confirm({ title: `Delete "${p!.title || "this property"}"?`, body: "This removes it permanently. Mark it Sold instead to keep it in your records.", ok: "Delete permanently", danger: true }))) return;
    try { await s.remove("properties", p!.id); setDirty(false); notify("Property deleted"); router.push("/admin/properties"); }
    catch (e: any) { notify(e.message, true); }
  }

  const bhkOpts: [string, string][] = [["", "Not set"], ["1", "1 BHK or 1 RK"], ["2", "2 BHK"], ["3", "3 BHK"], ["4", "4 BHK"], ["5", "5 BHK or more"]];
  const locs = settings.localities.includes(p.locality) ? settings.localities : [p.locality, ...settings.localities];
  const priceField = (label: string, k: "price" | "price_max" | "deposit", placeholder: string, hint?: string, error?: string) => (
    <PriceInput key={`${p.id}-${k}`} label={label} hint={hint} value={p[k]} placeholder={placeholder} error={error} compact={k !== "deposit" && cat !== "rent"}
      onChange={(v) => { set(k, v); if (k === "price" && errs.price) setErrs({ ...errs, price: undefined }); }} />
  );

  return (
    <>
      <div className="adm-body">
        <Link href="/admin/properties" className="help" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><I n="back" /> All properties</Link>

        <Box title="1. Type and basics" help="Choose the type first. The form only shows the fields that matter for it.">
          <div className="stack">
            <Seg<Category> label="Type" value={cat} onChange={(v) => set("category", v)} options={[["new", "New project"], ["resale", "Resale flat"], ["rent", "For rent"]]} />
            <div className="g2">
              <Text label="Title" required value={p.title} error={errs.title} onChange={(v) => { set("title", v); if (errs.title) setErrs({ ...errs, title: undefined }); }} placeholder={cat === "new" ? "e.g. Aurum Heights" : "e.g. 2 BHK with open balcony"} max={70} />
              <Select label="Area" hint="add areas in Contact & settings" value={p.locality} onChange={(v) => set("locality", v)} options={locs} />
              {cat === "new" && <Text label="Builder or developer" value={p.builder} onChange={(v) => set("builder", v || null)} placeholder="e.g. JP Infra" />}
              <Text label="Full address" hint="optional" value={p.address} onChange={(v) => set("address", v || null)} placeholder="Building, road, landmark" />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 28px", alignItems: "center" }}>
              <div className="f"><span className="lbl">Show on website</span>
                <Seg<Property["status"]> label="Status" className="status" value={p.status} onChange={(v) => set("status", v)} options={[["published", "Live"], ["draft", "Hidden"], ["sold", cat === "rent" ? "Rented out" : "Sold"]]} />
              </div>
              <Switch checked={p.featured} onChange={(v) => set("featured", v)} label="Show this first in lists" />
            </div>
          </div>
        </Box>

        <Box title="2. Price" help={<>Type the amount in rupees, like <b>8500000</b>, or write <b>85 lakh</b> or <b>1.2 cr</b>. {cat === "rent" && "For rentals, enter the monthly rent."}</>}>
          <div className="g3">
            {priceField(cat === "rent" ? "Monthly rent" : cat === "new" ? "Starting price" : "Price", "price", cat === "rent" ? "25000" : "85 lakh", undefined, errs.price)}
            {cat !== "rent" ? priceField("Up to", "price_max", "1.45 cr", "optional, for a range", errs.price_max) : priceField("Deposit", "deposit", "100000", "optional")}
            <Text label="Price label" hint="optional, replaces the price" value={p.price_label} onChange={(v) => { set("price_label", v || null); if (errs.price) setErrs({ ...errs, price: undefined }); }} placeholder="Price on request" />
          </div>
          <p className="help" style={{ marginTop: 12 }}>The website will show: <b>{priceText(p)}</b></p>
        </Box>

        <Box title="3. Size">
          <div className="g4">
            <Select label="Bedrooms from" value={p.bhk_min ?? ""} onChange={(v) => set("bhk_min", v ? Number(v) : null)} options={bhkOpts} />
            <Select label="Bedrooms to" value={p.bhk_max ?? ""} onChange={(v) => set("bhk_max", v ? Number(v) : null)} options={bhkOpts} />
            <Text label="Carpet area from" hint="sq ft" inputMode="numeric" value={p.carpet_min ?? ""} onChange={(v) => set("carpet_min", num(v))} placeholder="420" />
            <Text label="Carpet area to" hint="sq ft, optional" inputMode="numeric" value={p.carpet_max ?? ""} error={errs.carpet} onChange={(v) => set("carpet_max", num(v))} placeholder="980" />
            <Text className="span-all" label="Size text" hint="optional, shown instead of the bedroom numbers" value={p.configurations} onChange={(v) => set("configurations", v || null)} placeholder="1, 2 & 3 BHK" />
          </div>
          {errs.bhk && <p className="err" style={{ marginTop: 10 }}><I n="alert" />{errs.bhk}</p>}
        </Box>

        <Box title="4. Details">
          <div className="g3">
            {cat === "new" ? (
              <>
                <Text label="Possession" value={p.possession} onChange={(v) => set("possession", v || null)} placeholder="Dec 2027, or Ready to move" />
                <Text label="MahaRERA number" value={p.rera} onChange={(v) => set("rera", v || null)} placeholder="P51700012345" />
                <Text label="Parking" value={p.parking} onChange={(v) => set("parking", v || null)} placeholder="Multi-level parking" />
              </>
            ) : (
              <>
                <Text label="Floor" value={p.floor} onChange={(v) => set("floor", v || null)} placeholder="7th of 14" />
                <Select label="Furnishing" value={p.furnishing ?? ""} onChange={(v) => set("furnishing", v || null)} options={[["", "Not set"], "Unfurnished", "Semi-furnished", "Furnished"]} />
                <Text label="Building age" value={p.age} onChange={(v) => set("age", v || null)} placeholder="8 years" />
                <Text label="Parking" value={p.parking} onChange={(v) => set("parking", v || null)} placeholder="1 covered" />
                <Text label="Facing" value={p.facing} onChange={(v) => set("facing", v || null)} placeholder="East" />
              </>
            )}
          </div>
        </Box>

        <Box title="5. Photos" help="The first photo is the cover on listing cards. Use the star to make any photo the cover. Wide (landscape) photos look best.">
          <ImagesEditor images={p.images} onChange={(v) => set("images", v)} folder="properties" />
        </Box>

        <Box title="6. Description and features">
          <div className="stack">
            <Area label="Description" hint="leave a blank line between paragraphs" value={p.description} onChange={(v) => set("description", v)} rows={7} max={2000}
              placeholder="Towers, views, layouts, distance to the station, schools and markets nearby…" />
            <Lines label="Highlights" value={p.highlights} onChange={(v) => set("highlights", v)} placeholder={"5 minutes from Mira Road station\nMahaRERA registered\nVastu-friendly layouts"} />
            <div className="f">
              <span className="lbl">Amenities<span className="hint">tap to select</span></span>
              <div className="chipset">
                {[...new Set([...AMENITIES, ...p.amenities])].map((a) => {
                  const on = p.amenities.includes(a);
                  return <button type="button" key={a} aria-pressed={on} onClick={() => set("amenities", on ? p.amenities.filter((x) => x !== a) : [...p.amenities, a])}>{on && <I n="check" />}{a}</button>;
                })}
              </div>
              <AddAmenity onAdd={(a) => { if (!p.amenities.includes(a)) set("amenities", [...p.amenities, a]); }} />
            </div>
          </div>
        </Box>

        <Box title="7. Project facts and price list" help="Everything from here down is optional. A section only appears on the website once you fill it in.">
          <div className="stack">
            <RowsEditor<Fact> label="Project facts" help="shown in the facts grid at the top" addLabel="Add a fact"
              rows={d.facts} onChange={(v) => setD("facts", v)} cols={factCols("Fact", "Value", "Land area", "3.5 acres")} />
            <RowsEditor<{ type: string; size: string; price: string }> label="Price list" help="one row per home type" addLabel="Add a home type"
              rows={d.units} onChange={(v) => setD("units", v)}
              cols={[{ key: "type", label: "Home type", placeholder: "2 BHK" }, { key: "size", label: "Carpet area", placeholder: "665–702 sq ft" }, { key: "price", label: "Price", placeholder: "₹1.25 Cr onwards" }]} />
            <RowsEditor<{ title: string; image: string }> label="Floor plans" addLabel="Add a floor plan" folder="floor-plans"
              rows={d.floorPlans} onChange={(v) => setD("floorPlans", v)}
              cols={[{ key: "title", label: "Title", placeholder: "2 BHK, 665 sq ft" }, { key: "image", label: "Plan image", kind: "image" }]} />
          </div>
        </Box>

        <Box title="8. Location advantages">
          <RowsEditor<Fact> label="Nearby places" help="place and distance or travel time" addLabel="Add a place"
            rows={d.nearby} onChange={(v) => setD("nearby", v)} cols={factCols("Place", "Distance", "Mira Road station", "2.2 km")} />
        </Box>

        <Box title="9. Specifications and payment plan">
          <div className="stack">
            <RowsEditor<Fact> label="Specifications" addLabel="Add a specification"
              rows={d.specs} onChange={(v) => setD("specs", v)} cols={factCols("Item", "Detail", "Flooring", "Vitrified tiles in all rooms")} />
            <RowsEditor<Fact> label="Payment plan" addLabel="Add a stage"
              rows={d.paymentPlan} onChange={(v) => setD("paymentPlan", v)} cols={factCols("Stage", "Amount", "On booking", "10%")} />
          </div>
        </Box>

        <Box title="10. Video, brochure and master plan">
          <div className="g2">
            <Text label="YouTube video link" hint="optional" value={d.video} onChange={(v) => setD("video", v)} placeholder="https://youtu.be/…" />
            <FileField label="Brochure" hint="PDF, optional" accept="application/pdf" value={d.brochure} onChange={(v) => setD("brochure", v)} />
            <SingleImage label="Master plan" value={d.masterPlan} onChange={(v) => setD("masterPlan", v)} folder="master-plans" />
          </div>
        </Box>

        <Box title="11. Google search (optional)" help="Leave these empty and the website writes them for you. Fill them only for custom text on Google.">
          <div className="g2">
            <div className="stack">
              <Text label="Google title" max={60} value={p.seo_title} onChange={(v) => set("seo_title", v || null)} placeholder={`${p.title || "Project name"}, ${p.locality}`} />
              <Area label="Google description" max={160} rows={3} value={p.seo_description} onChange={(v) => set("seo_description", v || null)} placeholder="One or two sentences that make people click." />
              <Text label="Web address" hint="made from the title automatically" value={p.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(`${p.title} ${p.locality}`)} />
              <Text label="Google Maps embed link" hint="optional" value={p.map_url} onChange={(v) => set("map_url", v || null)} placeholder="https://www.google.com/maps?q=…&output=embed" />
            </div>
            <div className="f"><span className="lbl">Preview on Google</span>
              <div className="serp">
                <div className="u">shineproperties.in › property › {p.slug || slugify(`${p.title} ${p.locality}`) || "…"}</div>
                <div className="t">{(p.seo_title || `${p.title || "Project name"}, ${p.locality}, ${priceText(p)}`).slice(0, 65)} | Shine Properties</div>
                <div className="d">{(p.seo_description || p.description || "Your description appears here.").slice(0, 160)}</div>
              </div>
            </div>
          </div>
        </Box>
      </div>

      <SaveBar onSave={() => save()} saving={saving} dirty={dirty} label={p.status === "published" ? "Save and publish" : "Save"}>
        {!isNew && <button className="abtn ghost danger" onClick={remove}><I n="trash" /> Delete</button>}
        {!isNew && p.status === "published" && !dirty && <a className="abtn" href={`/property/${p.slug}`} target="_blank" rel="noopener"><I n="eye" /> View</a>}
        {p.status === "published" && <button className="abtn" disabled={saving} onClick={() => save("draft")}>Save as hidden</button>}
      </SaveBar>
    </>
  );
}

/** Keeps what the person typed ("85 lakh") and shows the parsed amount underneath as they type. */
function PriceInput({ label, hint, value, onChange, placeholder, error, compact }: { label: string; hint?: string; value: number | null; onChange: (v: number | null) => void; placeholder: string; error?: string; compact: boolean }) {
  const [text, setText] = useState(value != null ? String(value) : "");
  const parsed = num(text);
  return (
    <Text label={label} hint={hint} value={text} placeholder={placeholder} error={error}
      onChange={(t) => { setText(t); onChange(num(t)); }}
      extra={parsed ? <span className="ok">= {inr(parsed, compact)}</span> : text.trim() ? <span className="err"><I n="alert" />Type a number, like 8500000 or 85 lakh</span> : null} />
  );
}

function AddAmenity({ onAdd }: { onAdd: (a: string) => void }) {
  const [v, setV] = useState("");
  const add = () => { if (v.trim()) { onAdd(v.trim()); setV(""); } };
  return (
    <div className="inline-add">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Add another amenity" aria-label="Add another amenity" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
      <button type="button" className="abtn sm" onClick={add}><I n="plus" /> Add</button>
    </div>
  );
}
