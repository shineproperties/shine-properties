"use client";
import { useState } from "react";
import { Loading, useAdmin, useList, useUnsaved } from "./ui";
import { I } from "@/components/icons";
import type { Table } from "./store";

/** List editor for small tables (reviews, partners): edit inline, reorder, show/hide, delete. */
export function SimpleList<T extends { id: string; sort_order: number; published: boolean }>({
  table, blank, render, title, help, noun,
}: {
  table: Table;
  blank: () => Omit<T, "id">;
  render: (row: T, set: (patch: Partial<T>) => void) => React.ReactNode;
  title: (row: T) => string;
  help: string;
  noun: string;
}) {
  const { s, notify, confirm } = useAdmin();
  const { data, setData, loading } = useList<T>(table);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  useUnsaved(dirty.size > 0);

  const patch = (id: string, p: Partial<T>) => {
    setData((d) => d!.map((r) => (r.id === id ? { ...r, ...p } : r)));
    setDirty((x) => new Set(x).add(id));
  };
  async function add() {
    try {
      const max = Math.max(-1, ...(data || []).map((r) => r.sort_order));
      const row = await s.save<T>(table, { ...blank(), sort_order: max + 1, published: false });
      setData((d) => [...(d || []), row]);
      notify(`New ${noun} added as hidden. Fill it in, switch it on and press Save.`);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".rows > .box:last-child input")?.focus());
    } catch (e: any) { notify(e.message, true); }
  }
  async function saveAll() {
    const rows = (data || []).filter((r) => dirty.has(r.id));
    const blankOne = rows.find((r) => !title(r).trim());
    if (blankOne) { notify(`Every ${noun} needs a name before saving.`, true); return; }
    setBusy(true);
    try {
      await Promise.all(rows.map((r) => s.save(table, r)));
      setDirty(new Set());
      notify("Saved. The website updates in a few seconds.");
    } catch (e: any) { notify(e.message, true); }
    setBusy(false);
  }
  async function remove(r: T) {
    if (!(await confirm({ title: `Delete ${title(r) ? `"${title(r)}"` : `this ${noun}`}?`, ok: "Delete", danger: true }))) return;
    try {
      await s.remove(table, r.id);
      setData((d) => d!.filter((x) => x.id !== r.id));
      setDirty((x) => { const n = new Set(x); n.delete(r.id); return n; });
      notify(`${noun[0].toUpperCase()}${noun.slice(1)} deleted`);
    } catch (e: any) { notify(e.message, true); }
  }
  function move(i: number, d: number) {
    const a = [...(data || [])]; const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    const re = a.map((r, k) => ({ ...r, sort_order: k }));
    setData(re);
    setDirty(new Set(re.map((r) => r.id)));
  }

  return (
    <>
      <div className="adm-body">
        <div className="toolbar"><p className="help grow">{help}</p><button className="abtn primary" onClick={add}><I n="plus" /> Add {noun}</button></div>
        {loading && !data ? <Loading /> : !data?.length ? (
          <div className="box empty-box"><strong>No {noun}s yet</strong><button className="abtn primary" onClick={add}><I n="plus" /> Add the first {noun}</button></div>
        ) : (
          <div className="rows">
            {data.map((r, i) => (
              <div className="box stack" key={r.id} style={dirty.has(r.id) ? { borderColor: "var(--sun)" } : undefined}>
                {render(r, (p) => patch(r.id, p))}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <label className="switch"><input type="checkbox" role="switch" checked={r.published} onChange={(e) => patch(r.id, { published: e.target.checked } as Partial<T>)} /> {r.published ? "Shown on website" : "Hidden"}</label>
                  <span style={{ flex: 1 }} />
                  <button className="abtn sm icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up"><I n="up" /></button>
                  <button className="abtn sm icon" onClick={() => move(i, 1)} disabled={i === data.length - 1} aria-label="Move down" title="Move down"><I n="down" /></button>
                  <button className="abtn sm danger" onClick={() => remove(r)}><I n="trash" /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="savebar">
        <span className={`state${dirty.size ? " dirty" : ""}`}><span className="dot" />{dirty.size ? `${dirty.size} unsaved change${dirty.size > 1 ? "s" : ""}` : "All changes saved"}</span>
        <button className="abtn primary" disabled={busy || !dirty.size} onClick={saveAll}>{busy ? <><span className="spin" /> Saving</> : "Save changes"}</button>
      </div>
    </>
  );
}
