"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Loading, useAdmin, useList } from "@/components/admin/ui";
import { I } from "@/components/icons";
import { SearchInput } from "@/components/ui/SearchInput";
import { priceText } from "@/lib/format";
import { imgUrl } from "@/lib/img";
import { tokenize } from "@/lib/catalog";
import type { Property } from "@/lib/types";

const TABS: [string, string][] = [["all", "All"], ["new", "New projects"], ["resale", "Resale"], ["rent", "Rent"], ["draft", "Hidden"], ["sold", "Sold"]];
const CAT = { new: "New project", resale: "Resale", rent: "Rent" };
const STATUS = { published: "Live", draft: "Hidden", sold: "Sold" };

export default function PropertiesAdmin() {
  const { s, notify, confirm } = useAdmin();
  const { data, setData, loading, err, reload } = useList<Property>("properties");
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0, new: 0, resale: 0, rent: 0, draft: 0, sold: 0 };
    for (const p of data || []) { c.all++; c[p.category]++; if (p.status !== "published") c[p.status]++; }
    return c;
  }, [data]);

  const list = useMemo(() => {
    const words = tokenize(q);
    return (data || []).filter((p) => {
      if (tab === "draft" || tab === "sold") { if (p.status !== tab) return false; }
      else if (tab !== "all" && p.category !== tab) return false;
      if (!words.length) return true;
      const hay = `${p.title} ${p.locality} ${p.builder || ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [data, tab, q]);

  async function setStatus(p: Property, status: Property["status"]) {
    setBusy(p.id);
    try {
      const saved = await s.save<Property>("properties", { ...p, status });
      setData((d) => d!.map((x) => (x.id === p.id ? saved : x)));
      notify(status === "published" ? `"${p.title}" is now live` : status === "sold" ? `"${p.title}" marked as sold and hidden` : `"${p.title}" is hidden from the website`);
    } catch (e: any) { notify(e.message, true); }
    setBusy(null);
  }
  async function duplicate(p: Property) {
    setBusy(p.id);
    try {
      const { id, created_at, updated_at, ...rest } = p;
      const copy = await s.save<Property>("properties", { ...rest, title: `${p.title} (copy)`, slug: `${p.slug}-copy-${Date.now().toString(36).slice(-4)}`, status: "draft" });
      setData((d) => [copy, ...d!]);
      notify("Copy created as a hidden draft. Edit it, then make it live.");
    } catch (e: any) { notify(e.message, true); }
    setBusy(null);
  }
  async function remove(p: Property) {
    const ok = await confirm({ title: `Delete "${p.title}"?`, body: "This removes it permanently. To keep it in your records, mark it Sold instead.", ok: "Delete permanently", danger: true });
    if (!ok) return;
    setBusy(p.id);
    try { await s.remove("properties", p.id); setData((d) => d!.filter((x) => x.id !== p.id)); notify("Property deleted"); }
    catch (e: any) { notify(e.message, true); }
    setBusy(null);
  }

  return (
    <div className="adm-body">
      <div className="toolbar">
        <SearchInput id="adm-q" className="adm-search" label="Search properties" placeholder="Search by name, area or builder" value={q} onChange={setQ} />
        <Link className="abtn primary" href="/admin/properties/new"><I n="plus" /> Add property</Link>
      </div>
      <div className="chipbar" role="group" aria-label="Filter">
        {TABS.map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l} <span className="num">({counts[k] ?? 0})</span></button>)}
      </div>
      {err && <div className="err-box"><I n="alert" />{err} <button className="abtn sm" onClick={reload}>Try again</button></div>}
      {loading && !data ? <Loading /> : list.length === 0 ? (
        <div className="box empty-box">
          <strong>{q || tab !== "all" ? "Nothing matches" : "No properties yet"}</strong>
          <span>{q || tab !== "all" ? "Try another search or filter." : "Add your first property. It takes about two minutes."}</span>
          {!q && tab === "all" && <Link className="abtn primary" href="/admin/properties/new"><I n="plus" /> Add property</Link>}
        </div>
      ) : (
        <div className="rows">
          {list.map((p) => (
            <div className="row" key={p.id} style={busy === p.id ? { opacity: .6, pointerEvents: "none" } : undefined}>
              <div className="thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.images[0] ? <img src={imgUrl(p.images[0].url, 200)} alt="" loading="lazy" /> : "No photo"}
              </div>
              <div>
                <h3>{p.title}</h3>
                <div className="meta">
                  <span className="pill cat">{CAT[p.category]}</span>
                  <span className={`pill ${p.status}`}>{STATUS[p.status]}</span>
                  {p.featured && <span className="pill cat">Shown first</span>}
                  <span>{p.locality}</span>
                  <span>{priceText(p)}</span>
                  <span>{p.images.length} photo{p.images.length === 1 ? "" : "s"}</span>
                </div>
              </div>
              <div className="acts">
                <Link className="abtn sm primary" href={`/admin/properties/${p.id}`}><I n="edit" /> Edit</Link>
                {p.status === "published"
                  ? <button className="abtn sm" onClick={() => setStatus(p, "draft")}>Hide</button>
                  : <button className="abtn sm" onClick={() => setStatus(p, "published")}>Make live</button>}
                {p.status !== "sold" && <button className="abtn sm" onClick={() => setStatus(p, "sold")}>{p.category === "rent" ? "Rented" : "Sold"}</button>}
                <button className="abtn sm icon" onClick={() => duplicate(p)} title="Make a copy" aria-label={`Copy ${p.title}`}><I n="copy" /></button>
                {p.status === "published" && <a className="abtn sm icon" href={`/property/${p.slug}`} target="_blank" rel="noopener" title="View on website" aria-label={`View ${p.title} on website`}><I n="eye" /></a>}
                <button className="abtn sm icon danger" onClick={() => remove(p)} title="Delete" aria-label={`Delete ${p.title}`}><I n="trash" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
