"use client";
import Link from "next/link";
import { useState } from "react";
import { Loading, useAdmin, useList } from "@/components/admin/ui";
import { I } from "@/components/icons";
import { DEMO_POSTS } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { imgUrl } from "@/lib/img";
import type { Post } from "@/lib/types";

export default function BlogAdmin() {
  const { s, notify, confirm } = useAdmin();
  const { data, setData, loading, reload } = useList<Post>("blog_posts");
  const [adding, setAdding] = useState(false);

  async function addStarters() {
    setAdding(true);
    try {
      for (const p of DEMO_POSTS) { const { id, ...rest } = p; await s.save("blog_posts", { ...rest, published_at: new Date().toISOString() }); }
      notify("3 starter guides added and published");
      reload();
    } catch (e: any) { notify(e.message, true); }
    setAdding(false);
  }
  async function remove(p: Post) {
    if (!(await confirm({ title: `Delete "${p.title}"?`, body: "This removes the guide permanently. Set it to Draft instead to hide it.", ok: "Delete permanently", danger: true }))) return;
    try { await s.remove("blog_posts", p.id); setData((d) => d!.filter((x) => x.id !== p.id)); notify("Guide deleted"); } catch (e: any) { notify(e.message, true); }
  }

  return (
    <div className="adm-body">
      <div className="toolbar">
        <p className="help grow">Guides bring visitors from Google. One helpful guide a month about buying, renting or living in Mira Road makes a real difference.</p>
        <Link className="abtn primary" href="/admin/blog/new"><I n="plus" /> Write a guide</Link>
      </div>
      {loading && !data ? <Loading /> : !data?.length ? (
        <div className="box empty-box">
          <strong>No guides yet</strong>
          <span>Start with three ready-made guides (buying in Mira Road, carpet area explained, renting checklist) and edit them as you like.</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
            <button className="abtn sun" onClick={addStarters} disabled={adding}>{adding ? <><span className="spin" /> Adding</> : "Add 3 starter guides"}</button>
            <Link className="abtn" href="/admin/blog/new">Write my own</Link>
          </div>
        </div>
      ) : (
        <div className="rows">
          {data.map((p) => (
            <div className="row" key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="thumb">{p.cover_url ? <img src={imgUrl(p.cover_url, 200)} alt="" loading="lazy" /> : "No cover"}</div>
              <div>
                <h3>{p.title}</h3>
                <div className="meta">
                  <span className={`pill ${p.status}`}>{p.status === "published" ? "Live" : "Draft"}</span>
                  <span>{formatDate(p.published_at || p.updated_at)}</span>
                  {p.tags.map((t) => <span key={t}>{t}</span>)}
                </div>
              </div>
              <div className="acts">
                <Link className="abtn sm primary" href={`/admin/blog/${p.id}`}><I n="edit" /> Edit</Link>
                {p.status === "published" && <a className="abtn sm icon" href={`/blog/${p.slug}`} target="_blank" rel="noopener" aria-label="View on website" title="View on website"><I n="eye" /></a>}
                <button className="abtn sm icon danger" onClick={() => remove(p)} aria-label={`Delete ${p.title}`} title="Delete"><I n="trash" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
