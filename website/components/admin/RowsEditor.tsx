"use client";
import { useRef, useState } from "react";
import { I } from "@/components/icons";
import { imgUrl } from "@/lib/img";
import { notify, useAdmin } from "./ui";

export type Col<T> = {
  key: keyof T & string;
  label: string;
  placeholder?: string;
  /** "area" = multi-line text, "image" = upload button. */
  kind?: "text" | "area" | "image";
  wide?: boolean;
};

/**
 * Edits a small table of rows (price list, nearby places, FAQs…).
 * Empty rows are dropped on save by the parent, so an untouched section stays empty
 * and is hidden on the website.
 */
export function RowsEditor<T extends { [K in keyof T]: string }>({ label, help, rows, onChange, cols, addLabel, folder = "properties" }: {
  label: string;
  help?: string;
  rows: T[] | undefined;
  onChange: (rows: T[]) => void;
  cols: Col<T>[];
  addLabel: string;
  folder?: string;
}) {
  const list = rows || [];
  const blank = () => Object.fromEntries(cols.map((c) => [c.key, ""])) as T;
  const setCell = (i: number, k: keyof T, v: string) => onChange(list.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const a = [...list]; [a[i], a[j]] = [a[j], a[i]]; onChange(a);
  };

  return (
    <div className="f rows-ed">
      <span className="lbl">{label}{help && <span className="hint">{help}</span>}</span>
      {list.length === 0 && <p className="rows-empty">Nothing added yet, so this section is hidden on the website.</p>}
      {list.map((r, i) => (
        <div className="rows-row" key={i}>
          <div className="rows-cells">
            {cols.map((c) => {
              const id = `${label}-${i}-${c.key}`.replace(/\W+/g, "-");
              if (c.kind === "image") return <ImageCell key={c.key} label={c.label} value={r[c.key]} folder={folder} onChange={(v) => setCell(i, c.key, v)} />;
              return (
                <label key={c.key} className={`rows-cell${c.wide ? " wide" : ""}`} htmlFor={id}>
                  <span>{c.label}</span>
                  {c.kind === "area"
                    ? <textarea id={id} rows={3} value={r[c.key] || ""} placeholder={c.placeholder} onChange={(e) => setCell(i, c.key, e.target.value)} />
                    : <input id={id} value={r[c.key] || ""} placeholder={c.placeholder} onChange={(e) => setCell(i, c.key, e.target.value)} />}
                </label>
              );
            })}
          </div>
          <div className="rows-tools">
            <button type="button" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}><I n="up" /></button>
            <button type="button" aria-label="Move down" title="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><I n="down" /></button>
            <button type="button" aria-label="Remove row" title="Remove" onClick={() => onChange(list.filter((_, j) => j !== i))}><I n="trash" /></button>
          </div>
        </div>
      ))}
      <button type="button" className="abtn sm rows-add" onClick={() => onChange([...list, blank()])}><I n="plus" /> {addLabel}</button>
    </div>
  );
}

function ImageCell({ label, value, onChange, folder }: { label: string; value: string; onChange: (v: string) => void; folder: string }) {
  const { s } = useAdmin();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  async function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return notify("Please choose an image file.", true);
    setBusy(true);
    try { onChange(await s.upload(f, folder)); notify("Uploaded. Press Save to publish."); }
    catch (e: any) { notify(e.message, true); }
    setBusy(false);
  }
  return (
    <div className="rows-cell rows-img">
      <span>{label}</span>
      <div className="rows-img-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="prev">{busy ? <span className="spin" /> : value ? <img src={imgUrl(value, 240)} alt="" /> : "No image"}</div>
        <button type="button" className="abtn sm" disabled={busy} onClick={() => input.current?.click()}><I n="upload" />{value ? "Change" : "Upload"}</button>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

/** Upload any file (e.g. a PDF brochure) and keep its link. */
export function FileField({ label, hint, value, onChange, accept, folder = "brochures" }: { label: string; hint?: string; value: string | undefined; onChange: (v: string) => void; accept: string; folder?: string }) {
  const { s } = useAdmin();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  async function pick(f?: File) {
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) return notify("That file is over 20 MB. Please use a smaller PDF.", true);
    setBusy(true);
    try { onChange(await s.upload(f, folder)); notify("File uploaded. Press Save to publish."); }
    catch (e: any) { notify(e.message, true); }
    setBusy(false);
  }
  return (
    <div className="f">
      <span className="lbl">{label}{hint && <span className="hint">{hint}</span>}</span>
      <div className="file-field">
        <span className="file-name">{busy ? "Uploading…" : value ? decodeURIComponent(value.split("/").pop() || "File added") : "No file"}</span>
        <button type="button" className="abtn sm" disabled={busy} onClick={() => input.current?.click()}><I n="upload" />{value ? "Replace" : "Upload"}</button>
        {value && <button type="button" className="abtn ghost sm" onClick={() => onChange("")}>Remove</button>}
      </div>
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}
