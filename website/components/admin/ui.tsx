"use client";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import type { Store, Table } from "./store";
import { photoSize, SHARP_MIN } from "./store";
import { imgUrl } from "@/lib/img";
import { toast } from "@/lib/shortlist";
import type { Img, Settings } from "@/lib/types";
import { I } from "@/components/icons";
import { Dropdown } from "@/components/ui/Dropdown";

/* ---------- context ---------- */
type ConfirmOpts = { title: string; body?: string; ok?: string; danger?: boolean };
type Ctx = {
  s: Store;
  email: string;
  notify: (m: string, bad?: boolean) => void;
  confirm: (o: ConfirmOpts) => Promise<boolean>;
  newLeads: number;
  refreshLeads: () => void;
  setDirty: (d: boolean) => void;
};
export const AdminCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAdmin = () => useContext(AdminCtx);
export const notify = (m: string, bad = false) => toast(m, bad ? "bad" : "ok");

/** A styled confirmation dialog (instead of the browser's plain pop-up). */
export function useConfirmHost() {
  const [req, setReq] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setReq({ ...o, resolve })), []);
  const done = (v: boolean) => { req?.resolve(v); setReq(null); };
  useEffect(() => {
    if (!req) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && done(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  });
  const node = req ? (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && done(false)}>
      <div className="cdlg" role="alertdialog" aria-modal="true" aria-labelledby="cdlg-t">
        <h2 id="cdlg-t">{req.title}</h2>
        {req.body && <p>{req.body}</p>}
        <div className="btns">
          <button className="abtn" onClick={() => done(false)} autoFocus>Cancel</button>
          <button className={`abtn ${req.danger ? "danger" : "primary"}`} onClick={() => done(true)}>{req.ok || "Confirm"}</button>
        </div>
      </div>
    </div>
  ) : null;
  return { confirm, node };
}

/** Loads data; shows the last cached copy instantly (no flash of "Loading…") while fresh data arrives. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = [], initial?: T | null) {
  const [data, setData] = useState<T | null>(initial ?? null);
  const [loading, setLoading] = useState(initial == null);
  const [err, setErr] = useState("");
  const alive = useRef(true);
  const load = useCallback(() => {
    setLoading(true);
    fn().then((d) => { if (alive.current) { setData(d); setErr(""); } })
      .catch((e) => alive.current && setErr(e.message || "Could not load. Check your connection and try again."))
      .finally(() => alive.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { alive.current = true; load(); return () => { alive.current = false; }; }, [load]);
  return { data, setData, loading, err, reload: load };
}
export const useList = <T,>(t: Table) => {
  const { s } = useAdmin();
  return useLoad<T[]>(() => s.list<T>(t), [t], (s.peek?.(t) as T[] | undefined) ?? null);
};

/** Warns before leaving the page with unsaved changes. */
export function useUnsaved(dirty: boolean) {
  const { setDirty } = useAdmin();
  useEffect(() => {
    setDirty(dirty);
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, setDirty]);
  useEffect(() => () => setDirty(false), [setDirty]);
}

/* ---------- fields ---------- */
type Base = { label: string; hint?: string; className?: string; error?: string; required?: boolean };
const Lbl = ({ label, hint, required }: Base) => (
  <span className="lbl">{label}{required && <span className="req" aria-hidden="true">*</span>}{hint && <span className="hint">{hint}</span>}</span>
);
const Err = ({ id, error }: { id: string; error?: string }) => (error ? <p className="err" id={id}><I n="alert" />{error}</p> : null);

export function Text(p: Base & { value: string | number | null | undefined; onChange: (v: string) => void; placeholder?: string; type?: string; max?: number; inputMode?: "numeric" | "text" | "tel" | "email" | "url"; extra?: React.ReactNode }) {
  const id = useId();
  const v = p.value ?? "";
  return (
    <div className={`f ${p.className || ""}`}>
      <label htmlFor={id}><Lbl {...p} /></label>
      <input id={id} type={p.type || "text"} value={v} placeholder={p.placeholder} inputMode={p.inputMode} maxLength={p.max ? p.max + 40 : undefined}
        aria-invalid={!!p.error} aria-describedby={p.error ? `${id}-e` : undefined} onChange={(e) => p.onChange(e.target.value)} />
      {p.extra}
      <Err id={`${id}-e`} error={p.error} />
      {p.max ? <span className={`counter${String(v).length > p.max ? " over" : ""}`}>{String(v).length} / {p.max}</span> : null}
    </div>
  );
}

export function Area(p: Base & { value: string | null | undefined; onChange: (v: string) => void; placeholder?: string; rows?: number; max?: number; code?: boolean }) {
  const id = useId();
  const v = p.value ?? "";
  return (
    <div className={`f ${p.className || ""}`}>
      <label htmlFor={id}><Lbl {...p} /></label>
      <textarea id={id} className={p.code ? "code" : ""} value={v} rows={p.rows} placeholder={p.placeholder} aria-invalid={!!p.error} onChange={(e) => p.onChange(e.target.value)} />
      <Err id={`${id}-e`} error={p.error} />
      {p.max ? <span className={`counter${v.length > p.max ? " over" : ""}`}>{v.length} / {p.max}</span> : null}
    </div>
  );
}

export function Select(p: Base & { value: string | number | null | undefined; onChange: (v: string) => void; options: (string | readonly [string, string])[] }) {
  const id = useId();
  return (
    <div className={`f ${p.className || ""}`}>
      <label htmlFor={id}><Lbl {...p} /></label>
      <Dropdown id={id} variant="admin" label={p.label} value={String(p.value ?? "")} onChange={p.onChange} options={p.options} invalid={!!p.error} />
    </div>
  );
}

export function Seg<T extends string>({ value, onChange, options, className = "", label }: { value: T; onChange: (v: T) => void; options: [T, string][]; className?: string; label?: string }) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map(([v, l]) => <button type="button" key={v} data-v={v} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <label className="switch"><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
}

/** Each line becomes one list item: the simplest list editor for non-technical users. */
export function Lines({ label, hint = "one per line", value, onChange, placeholder }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState(value.join("\n"));
  const last = useRef(value);
  useEffect(() => { if (value !== last.current) { setText(value.join("\n")); last.current = value; } }, [value]);
  return (
    <Area label={label} hint={hint} value={text} placeholder={placeholder}
      onChange={(t) => { setText(t); const arr = t.split("\n").map((x) => x.trim()).filter(Boolean); last.current = arr; onChange(arr); }} />
  );
}

export function Box({ title, help, children, className = "" }: { title: string; help?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`box ${className}`}>
      <div className="box-head"><h2>{title}</h2>{help && <p>{help}</p>}</div>
      {children}
    </section>
  );
}

/* ---------- images ---------- */
export function ImagesEditor({ images, onChange, folder }: { images: Img[]; onChange: (v: Img[]) => void; folder: string }) {
  const { s } = useAdmin();
  const [busy, setBusy] = useState(0);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(images);
  latest.current = images;

  async function add(files: FileList | File[]) {
    const all = [...files];
    const list = all.filter((f) => f.type.startsWith("image/"));
    if (list.length < all.length) notify("Some files were skipped because they are not images.", true);
    if (!list.length) return;
    warnSmall(list);
    setBusy((b) => b + list.length);
    // Upload in parallel, keep the order the user picked.
    const results = await Promise.all(list.map((f) =>
      s.upload(f, folder).then((url) => ({ url, alt: "" }))
        .catch((e) => { notify(`${f.name} could not be uploaded: ${e.message}`, true); return null; })
        .finally(() => setBusy((b) => b - 1))));
    const ok = results.filter(Boolean) as Img[];
    if (ok.length) { onChange([...latest.current, ...ok]); notify(`${ok.length} photo${ok.length > 1 ? "s" : ""} added. Press Save to publish.`); }
  }
  const move = (i: number, d: number) => {
    const a = [...images]; const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; onChange(a);
  };
  const cover = (i: number) => { const a = [...images]; const [x] = a.splice(i, 1); onChange([x, ...a]); notify("Cover photo changed"); };

  return (
    <div>
      <div
        className={`drop${over ? " over" : ""}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
      >
        <I n="upload" />
        <strong>Add photos</strong>
        <span>Click to choose, or drag photos here. Pick several at once. Large phone photos are shrunk automatically.</span>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      </div>
      {(images.length > 0 || busy > 0) && (
        <div className="imgs">
          {images.map((im, i) => (
            <figure key={im.url + i} className={i === 0 ? "cover" : ""}>
              <div className="shot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl(im.url, 320)} alt={`Photo ${i + 1}`} loading="lazy" />
                {i === 0 && <span className="tagc">Cover</span>}
              </div>
              <figcaption>
                <button type="button" title="Move earlier" aria-label="Move photo earlier" disabled={i === 0} onClick={() => move(i, -1)}><I n="left" /></button>
                <button type="button" title="Make cover photo" aria-label="Make this the cover photo" disabled={i === 0} onClick={() => cover(i)}><I n="star" /></button>
                <button type="button" title="Move later" aria-label="Move photo later" disabled={i === images.length - 1} onClick={() => move(i, 1)}><I n="right" /></button>
                <button type="button" title="Remove photo" aria-label="Remove photo" onClick={() => onChange(images.filter((_, k) => k !== i))}><I n="trash" /></button>
              </figcaption>
            </figure>
          ))}
          {Array.from({ length: busy }, (_, i) => <figure key={`b${i}`}><div className="up"><span className="spin" />Uploading</div></figure>)}
        </div>
      )}
    </div>
  );
}

/** Warns, without blocking, when a photo is too small to look sharp on the website. */
async function warnSmall(files: File[]) {
  const sizes = await Promise.all(files.map(photoSize));
  const small = files.filter((_, i) => sizes[i] > 0 && sizes[i] < SHARP_MIN);
  if (!small.length) return;
  const one = small.length === 1;
  notify(
    `${one ? `“${small[0].name}” is only ${sizes[files.indexOf(small[0])]} pixels` : `${small.length} photos are under ${SHARP_MIN} pixels`} and will look blurry on the website. Upload the full-size ${one ? "photo" : "photos"} if you have ${one ? "it" : "them"}.`,
    true
  );
}

export function SingleImage({ value, onChange, folder, label = "Photo" }: { value: string | null | undefined; onChange: (v: string) => void; folder: string; label?: string }) {
  const { s } = useAdmin();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  async function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return notify("Please choose an image file.", true);
    warnSmall([f]);
    setBusy(true);
    try { onChange(await s.upload(f, folder)); notify("Photo uploaded. Press Save to publish."); }
    catch (e: any) { notify(e.message, true); }
    setBusy(false);
  }
  return (
    <div className="f">
      <span className="lbl">{label}</span>
      <div className="single-img">
        <div className="prev">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {busy ? <span className="spin" /> : value ? <img src={imgUrl(value, 400)} alt="" /> : "No photo"}
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <button type="button" className="abtn" disabled={busy} onClick={() => input.current?.click()}><I n="upload" />{value ? "Change photo" : "Upload photo"}</button>
          {value && <button type="button" className="abtn ghost sm" onClick={() => onChange("")}>Remove</button>}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </div>
  );
}

/* ---------- saving ---------- */
export function SaveBar({ onSave, saving, dirty, label = "Save changes", children }: { onSave: () => void; saving: boolean; dirty: boolean; label?: string; children?: React.ReactNode }) {
  useEffect(() => {
    // Ctrl/Cmd + S saves.
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (!saving) onSave(); } };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onSave, saving]);
  return (
    <div className="savebar">
      <span className={`state${dirty ? " dirty" : ""}`}><span className="dot" />{dirty ? "Unsaved changes" : "All changes saved"}</span>
      {children}
      <button className="abtn primary" disabled={saving} onClick={onSave}>{saving ? <><span className="spin" /> Saving</> : label}</button>
    </div>
  );
}

/** Loader/saver for pages that edit site settings (banner, popup, contact…). */
export function useSettingsEditor() {
  const { s } = useAdmin();
  const { data, setData } = useLoad<Settings>(() => s.settings(), [], s.peekSettings?.() ?? null);
  const [saving, setSaving] = useState(false);
  const [dirty, setD] = useState(false);
  useUnsaved(dirty);
  const update = (fn: (d: Settings) => Settings) => { setData((d) => (d ? fn(d) : d)); setD(true); };
  const save = async () => {
    if (!data) return;
    setSaving(true);
    try { await s.saveSettings(data); setD(false); notify("Saved. The website updates in a few seconds."); }
    catch (e: any) { notify(e.message, true); }
    setSaving(false);
  };
  return { data, update, save, saving, dirty };
}

export const Loading = ({ rows = 4 }: { rows?: number }) => (
  <div className="rows" aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="skel" />)}</div>
);
