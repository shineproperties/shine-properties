"use client";
import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/types";
import { waLink } from "@/lib/format";
import { imgUrl } from "@/lib/img";
import { I, IconWA } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { cleanPhone, validName, validPhone } from "@/lib/validate";

const SEEN = "shine-popup-seen";
const DONE = "shine-popup-done";
const NEEDS = ["New project", "Resale", "Rent"] as const;
const SIZES = ["1 BHK", "2 BHK", "3 BHK", "4 BHK +"];
const RENT_BUDGETS = ["Up to ₹20,000", "₹20,000 to ₹30,000", "₹30,000 to ₹50,000", "Above ₹50,000"];
const SALE_BUDGETS = ["Up to ₹75 L", "₹75 L to ₹1 Cr", "₹1 Cr to ₹1.5 Cr", "₹1.5 Cr to ₹2.5 Cr", "Above ₹2.5 Cr"];

export function EntryPopup({ popup, whatsapp }: { popup: Settings["popup"]; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [need, setNeed] = useState<(typeof NEEDS)[number]>("New project");
  const [bhk, setBhk] = useState("");
  const [errs, setErrs] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!popup.enabled) return;
    try {
      if (localStorage.getItem(DONE)) return;
      if (popup.frequency === "session" && sessionStorage.getItem(SEEN)) return;
      if (popup.frequency === "day" && Date.now() - Number(localStorage.getItem(SEEN) || 0) < 86400000) return;
    } catch { /* private mode: show once */ }
    const t = setTimeout(() => {
      // Don't interrupt someone who already has a dialog open (e.g. the photo viewer).
      if (document.querySelector('[aria-modal="true"]')) return;
      lastFocus.current = document.activeElement;
      setOpen(true);
      try { sessionStorage.setItem(SEEN, "1"); localStorage.setItem(SEEN, String(Date.now())); } catch {}
    }, Math.max(0, popup.delaySeconds) * 1000);
    return () => clearTimeout(t);
  }, [popup]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("input, button.modal-x")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && box.current) {
        // Keep keyboard focus inside the dialog.
        const f = box.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([type=hidden]), a[href]");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open]);

  function close() {
    setOpen(false);
    (lastFocus.current as HTMLElement | null)?.focus?.();
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const phone = cleanPhone(String(f.get("phone") || ""));
    const next = { name: validName(name), phone: validPhone(phone) };
    setErrs(next);
    if (next.name || next.phone) {
      box.current?.querySelector<HTMLElement>(`[name="${next.name ? "name" : "phone"}"]`)?.focus();
      return;
    }
    const budget = String(f.get("budget") || "");
    const what = [need, bhk, budget && `budget ${budget}`].filter(Boolean).join(", ");
    fetch("/api/enquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, phone, interest: what, source: "popup", website: f.get("website") }),
      keepalive: true,
    }).catch(() => {});
    const link = waLink(whatsapp, `Hi Shine Properties, I'm ${name} (${phone}). I'm looking for: ${what}, in Mira Road. Please share details.`);
    window.open(link, "_blank", "noopener");
    try { localStorage.setItem(DONE, "1"); } catch {}
    setDone(link);
  }

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="popup-title" ref={box}>
        <button type="button" className="modal-x" onClick={close} aria-label="Close"><I n="close" /></button>
        <div className="modal-media">
          {popup.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imgUrl(popup.image, 1280)} alt="" />
          )}
          <ul>
            <li><I n="check" /> New projects across Mira Road</li>
            <li><I n="check" /> Carpet area and full cost upfront</li>
            <li><I n="check" /> Free site visits and loan help</li>
          </ul>
        </div>
        {done ? (
          <div className="modal-body modal-done" aria-live="polite">
            <span className="ok"><I n="check" /></span>
            <h2 id="popup-title">Thank you. We'll be in touch soon.</h2>
            <p className="muted">WhatsApp has opened with your details. Press send there and our team will reply with matching homes.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a className="btn btn-wa" href={done} target="_blank" rel="noopener noreferrer"><IconWA /> Open WhatsApp again</a>
              <button type="button" className="btn btn-outline" onClick={close}>Keep browsing</button>
            </div>
          </div>
        ) : (
          <form className="modal-body" onSubmit={submit} noValidate>
            <h2 id="popup-title">{popup.title}</h2>
            <p>{popup.subtitle}</p>
            <div className="field">
              <span className="label" id="pp-need">I'm looking for</span>
              <div className="chips" role="group" aria-labelledby="pp-need">
                {NEEDS.map((x) => <button key={x} type="button" className="chip" aria-pressed={need === x} onClick={() => setNeed(x)}>{x}</button>)}
              </div>
            </div>
            <div className="field">
              <span className="label" id="pp-size">Size <span className="opt">(optional)</span></span>
              <div className="chips" role="group" aria-labelledby="pp-size">
                {SIZES.map((x) => <button key={x} type="button" className="chip" aria-pressed={bhk === x} onClick={() => setBhk(bhk === x ? "" : x)}>{x}</button>)}
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pp-name">Your name</label>
                <input id="pp-name" name="name" className="input" autoComplete="name" aria-invalid={!!errs.name} aria-describedby={errs.name ? "pp-name-e" : undefined} onInput={() => errs.name && setErrs({ ...errs, name: undefined })} />
                {errs.name && <p className="err" id="pp-name-e"><I n="alert" />{errs.name}</p>}
              </div>
              <div className="field">
                <label htmlFor="pp-phone">Mobile number</label>
                <input id="pp-phone" name="phone" className="input num" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? "pp-phone-e" : undefined} onInput={() => errs.phone && setErrs({ ...errs, phone: undefined })} />
                {errs.phone && <p className="err" id="pp-phone-e"><I n="alert" />{errs.phone}</p>}
              </div>
              <div className="field full">
                <label htmlFor="pp-budget">Budget <span className="opt">(optional)</span></label>
                <Dropdown key={need} id="pp-budget" name="budget" label="Budget" options={[["", "Not decided yet"], ...(need === "Rent" ? RENT_BUDGETS : SALE_BUDGETS)]} />
              </div>
            </div>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button type="submit" className="btn btn-wa btn-block"><IconWA /> {popup.buttonText}</button>
            <p className="fine">We use your number only to reply to this enquiry.</p>
          </form>
        )}
      </div>
    </div>
  );
}
