"use client";
import { useMemo, useState } from "react";
import { Loading, useAdmin, useList } from "@/components/admin/ui";
import { I } from "@/components/icons";
import type { Enquiry } from "@/lib/types";
import { Dropdown } from "@/components/ui/Dropdown";

const SRC: Record<string, string> = { popup: "Welcome popup", contact: "Contact page", property: "Property page" };
const TABS = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"], ["all", "All"]] as const;

const STATUS_OPTS = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]] as const;

export default function EnquiriesAdmin() {
  const { s, notify, confirm, refreshLeads } = useAdmin();
  const { data, setData, loading, reload } = useList<Enquiry>("enquiries");
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("new");
  const list = useMemo(() => (data || []).filter((e) => tab === "all" || e.status === tab), [data, tab]);
  const count = (k: string) => (data || []).filter((e) => k === "all" || e.status === k).length;

  async function setStatus(e: Enquiry, status: Enquiry["status"]) {
    const prev = data;
    setData((d) => d!.map((x) => (x.id === e.id ? { ...x, status } : x)));
    try { await s.save<Enquiry>("enquiries", { ...e, status }); refreshLeads(); notify(`Marked ${e.name} as ${status}`); }
    catch (err: any) { setData(prev); notify(err.message, true); }
  }
  async function remove(e: Enquiry) {
    if (!(await confirm({ title: `Delete the enquiry from ${e.name}?`, body: "Their name and number will be removed permanently.", ok: "Delete", danger: true }))) return;
    try { await s.remove("enquiries", e.id); setData((d) => d!.filter((x) => x.id !== e.id)); refreshLeads(); notify("Enquiry deleted"); }
    catch (err: any) { notify(err.message, true); }
  }
  function exportCsv() {
    const rows = [["Date", "Name", "Phone", "Looking for", "Message", "From", "Status"], ...(data || []).map((e) => [new Date(e.created_at).toLocaleString("en-IN"), e.name, e.phone, e.interest || "", e.message || "", SRC[e.source] || e.source, e.status])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `shine-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    notify("Download started. Open the file in Excel.");
  }
  const wa = (e: Enquiry) => `https://wa.me/91${e.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Hi ${e.name}, this is Shine Properties, Mira Road. Thank you for your enquiry${e.interest ? ` about ${e.interest}` : ""}.`)}`;

  return (
    <div className="adm-body">
      <div className="toolbar">
        <p className="help grow">Everyone who filled the welcome popup or the contact form. Mark them Contacted after you call back.</p>
        <button className="abtn" onClick={reload}>Refresh</button>
        <button className="abtn" onClick={exportCsv} disabled={!data?.length}><I n="download" /> Download for Excel</button>
      </div>
      <div className="chipbar" role="group" aria-label="Filter">
        {TABS.map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l} <span className="num">({count(k)})</span></button>)}
      </div>
      {loading && !data ? <Loading /> : !list.length ? (
        <div className="box empty-box"><strong>No {tab === "all" ? "" : `${tab} `}enquiries</strong><span>New enquiries from the website appear here automatically.</span></div>
      ) : (
        <div className="box" style={{ padding: 0, overflow: "hidden" }}>
          <table className="leads">
            <thead><tr><th>When</th><th>Name and phone</th><th>Looking for</th><th>From</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id}>
                  <td data-k="When" style={{ whiteSpace: "nowrap" }}>{new Date(e.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td>
                  <td><b>{e.name}</b><br /><a className="num" href={`tel:${e.phone}`}>{e.phone}</a></td>
                  <td data-k="Looking for">{e.interest || "Not given"}{e.message ? <><br /><span className="help">{e.message}</span></> : null}</td>
                  <td data-k="From">{SRC[e.source] || e.source}</td>
                  <td>
                    <Dropdown variant="admin-sm" label={`Status for ${e.name}`} value={e.status} onChange={(v) => setStatus(e, v as Enquiry["status"])} options={STATUS_OPTS} />
                  </td>
                  <td>
                    <div className="acts">
                      <a className="abtn sm icon" href={`tel:${e.phone}`} aria-label={`Call ${e.name}`} title="Call"><I n="phone" /></a>
                      <a className="abtn sm sun" href={wa(e)} target="_blank" rel="noopener">WhatsApp</a>
                      <button className="abtn sm icon danger" onClick={() => remove(e)} aria-label={`Delete enquiry from ${e.name}`} title="Delete"><I n="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
