"use client";
import Link from "next/link";
import { Box, Loading, useAdmin, useLoad } from "@/components/admin/ui";
import { I } from "@/components/icons";
import type { Enquiry, Post, Property } from "@/lib/types";

export default function Dashboard() {
  const { s } = useAdmin();
  const { data } = useLoad(async () => {
    const [props, posts, leads] = await Promise.all([s.list<Property>("properties"), s.list<Post>("blog_posts"), s.list<Enquiry>("enquiries")]);
    return { props, posts, leads };
  });
  const live = (c: string) => data?.props.filter((p) => p.category === c && p.status === "published").length ?? 0;
  const drafts = data?.props.filter((p) => p.status === "draft").length ?? 0;
  const noPhoto = data?.props.filter((p) => p.status === "published" && !p.images.length).length ?? 0;
  const newLeads = data?.leads.filter((l) => l.status === "new") ?? [];
  const wa = (phone: string, name: string) => `https://wa.me/91${phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Hi ${name}, this is Shine Properties, Mira Road. Thank you for your enquiry.`)}`;

  return (
    <div className="adm-body">
      <div className="kpis">
        {[
          [live("new"), "New projects live"], [live("resale"), "Resale flats live"], [live("rent"), "Rentals live"],
          [drafts, "Hidden drafts"], [data?.posts.length ?? 0, "Guides published"],
        ].map(([n, l]) => <div className="kpi" key={String(l)}><strong>{data ? n : "–"}</strong><span>{l}</span></div>)}
        <div className={`kpi${newLeads.length ? " alert" : ""}`}><strong>{data ? newLeads.length : "–"}</strong><span>New enquiries</span></div>
      </div>

      <div className="quick">
        <Link href="/admin/properties/new"><span className="ic"><I n="plus" /></span><strong>Add a property</strong><span>New project, resale or rental</span></Link>
        <Link href="/admin/enquiries"><span className="ic"><I n="mail" /></span><strong>Reply to enquiries</strong><span>People who asked for details</span></Link>
        <Link href="/admin/marquee"><span className="ic"><I n="mega" /></span><strong>Change the top banner</strong><span>Offers and announcements</span></Link>
        <Link href="/admin/blog/new"><span className="ic"><I n="doc" /></span><strong>Write a guide</strong><span>Helps you rank on Google</span></Link>
      </div>

      {noPhoto > 0 && (
        <div className="adm-demo" style={{ background: "#fff", borderColor: "var(--line)" }}>
          <span><b>{noPhoto} live {noPhoto === 1 ? "property has" : "properties have"} no photos.</b> Listings with photos get far more enquiries.</span>
          <Link href="/admin/properties" style={{ textDecoration: "underline", fontWeight: 700 }}>Add photos</Link>
        </div>
      )}

      <Box title="Latest enquiries" help="Reply quickly. Fast replies win clients.">
        {!data ? <Loading rows={2} /> : newLeads.length === 0 ? <p className="help">No new enquiries right now. New ones appear here and in Enquiries.</p> : (
          <div className="rows">
            {newLeads.slice(0, 5).map((l) => (
              <div className="row" key={l.id} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                <div><h3>{l.name}, <span className="num">{l.phone}</span></h3><div className="meta"><span>{l.interest || l.message}</span><span>{new Date(l.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span></div></div>
                <div className="acts">
                  <a className="abtn sm" href={`tel:${l.phone}`}><I n="phone" /> Call</a>
                  <a className="abtn sm sun" href={wa(l.phone, l.name)} target="_blank" rel="noopener">WhatsApp</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Box>

      <Box title="How changes go live">
        <p className="help">Press <b>Save</b> and the website updates within a few seconds. Set a property to <b>Hidden</b> to take it off the site, or <b>Sold</b> to keep it in your records without showing it.</p>
      </Box>
    </div>
  );
}
