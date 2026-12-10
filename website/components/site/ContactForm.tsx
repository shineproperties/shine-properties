"use client";
import { useRef, useState } from "react";
import { waLink } from "@/lib/format";
import { toast } from "@/lib/shortlist";
import { cleanPhone, validName, validPhone } from "@/lib/validate";
import { I, IconWA } from "../icons";
import { Dropdown } from "../ui/Dropdown";

const NEEDS = ["Buy in a new project", "Buy a resale flat", "Rent a flat", "Sell my flat", "Rent out my flat", "Get a home loan", "Get interiors done"];
const SIZES = [["", "Not sure yet"], "1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK or more"] as const;

type Errs = { name?: string; phone?: string };

export function ContactForm({ whatsapp, email }: { whatsapp: string; email: string }) {
  const [errs, setErrs] = useState<Errs>({});
  const [sent, setSent] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  function read(): { msg: string; need: string } | null {
    const d = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const phone = cleanPhone(d.phone || "");
    const next: Errs = { name: validName(d.name || ""), phone: validPhone(phone) };
    setErrs(next);
    if (next.name || next.phone) {
      form.current!.querySelector<HTMLElement>(`[name="${next.name ? "name" : "phone"}"]`)?.focus();
      toast("Please fix the highlighted fields.", "bad");
      return null;
    }
    const msg = `Hi Shine Properties, I'm ${d.name.trim()} (${phone}). I want to ${d.need.toLowerCase()}${d.bhk ? `, ${d.bhk}` : ""}.${d.msg?.trim() ? "\n\n" + d.msg.trim() : ""}`;
    fetch("/api/enquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: d.name, phone, interest: `${d.need}${d.bhk ? `, ${d.bhk}` : ""}`, message: d.msg, source: "contact", website: d.website }),
      keepalive: true,
    }).catch(() => {});
    return { msg, need: d.need };
  }

  if (sent)
    return (
      <div className="panel modal-done" aria-live="polite">
        <span className="ok"><I n="check" /></span>
        <h2 style={{ fontSize: "1.6rem" }}>Thank you. Your message is ready.</h2>
        <p className="muted">WhatsApp has opened with your details. Press send there and we'll reply, usually the same day.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a className="btn btn-wa" href={sent} target="_blank" rel="noopener noreferrer"><IconWA /> Open WhatsApp again</a>
          <button type="button" className="btn btn-outline" onClick={() => setSent(null)}>Send another enquiry</button>
        </div>
      </div>
    );

  const clear = (k: keyof Errs) => () => errs[k] && setErrs({ ...errs, [k]: undefined });
  return (
    <form
      ref={form}
      className="panel"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const r = read();
        if (!r) return;
        const link = waLink(whatsapp, r.msg);
        window.open(link, "_blank", "noopener");
        setSent(link);
      }}
    >
      <div className="form-grid">
        <div className="field">
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" className="input" autoComplete="name" aria-invalid={!!errs.name} aria-describedby={errs.name ? "c-name-e" : undefined} onInput={clear("name")} />
          {errs.name && <p className="err" id="c-name-e"><I n="alert" />{errs.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="c-phone">Mobile number</label>
          <input id="c-phone" name="phone" className="input num" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? "c-phone-e" : undefined} onInput={clear("phone")} />
          {errs.phone && <p className="err" id="c-phone-e"><I n="alert" />{errs.phone}</p>}
        </div>
        <div className="field">
          <label htmlFor="c-need">I want to</label>
          <Dropdown id="c-need" name="need" label="I want to" options={NEEDS} />
        </div>
        <div className="field">
          <label htmlFor="c-bhk">Size <span className="opt">(optional)</span></label>
          <Dropdown id="c-bhk" name="bhk" label="Size" options={SIZES} />
        </div>
        <div className="field full">
          <label htmlFor="c-msg">Anything else? <span className="opt">(optional)</span></label>
          <textarea id="c-msg" name="msg" className="input" maxLength={1000} placeholder="Budget, preferred area, when you want to move, parking…" />
        </div>
      </div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="form-foot">
        <button type="submit" className="btn btn-wa"><IconWA /> Send on WhatsApp</button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            const r = read();
            if (!r) return;
            location.href = `mailto:${email}?subject=${encodeURIComponent(`Enquiry: ${r.need}`)}&body=${encodeURIComponent(r.msg)}`;
            toast("Your email app is opening with the message.");
          }}
        >
          <I n="mail" /> Send by email
        </button>
      </div>
      <p className="fine" style={{ marginTop: 14 }}>We use your details only to reply to this enquiry.</p>
    </form>
  );
}
