"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * The site's own dropdown, used everywhere instead of the browser's <select>.
 * Desktop/tablet: a list that opens under the field (or above it when there's no room).
 * Phones: a bottom sheet with large rows. Keyboard: arrows, Home/End, Enter/Space, Esc, type-to-jump.
 * With `name`, a hidden input carries the value so it works inside ordinary forms.
 */
export type DropdownOption = { value: string; label: string; hint?: string };
type Opt = string | readonly [string, string] | DropdownOption;

const norm = (o: Opt): DropdownOption =>
  typeof o === "string" ? { value: o, label: o } : Array.isArray(o) ? { value: o[0], label: o[1] } : (o as DropdownOption);

type Props = {
  options: readonly Opt[];
  /** Visible label text. Also the sheet title on phones. */
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  /** Look: "field" (hero search), "ctl" (filter bar), "input" (forms), "admin", "admin-sm". */
  variant?: "field" | "ctl" | "input" | "admin" | "admin-sm";
  className?: string;
  invalid?: boolean;
  disabled?: boolean;
};

const SHEET_QUERY = "(max-width: 640px)";

export function Dropdown({ options, label, value, defaultValue, onChange, name, id, variant = "input", className = "", invalid, disabled }: Props) {
  const auto = useId();
  const uid = id || `dd${auto.replace(/[^a-zA-Z0-9]/g, "")}`;
  const opts = useMemo(() => options.map(norm), [options]);
  const [inner, setInner] = useState(defaultValue ?? opts[0]?.value ?? "");
  const current = value !== undefined ? value : inner;
  const selIndex = Math.max(0, opts.findIndex((o) => o.value === current));
  const selected = opts[selIndex];

  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [active, setActive] = useState(selIndex);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const place = useCallback(() => {
    const b = btn.current;
    if (!b) return;
    const anchor = (b.closest("[data-dd-anchor]") as HTMLElement) || b;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const width = Math.min(Math.max(r.width, 220), vw - 16);
    const left = Math.min(Math.max(8, r.left), vw - width - 8);
    const below = vh - r.bottom - 12, above = r.top - 12;
    const want = Math.min(340, opts.length * 48 + 12);
    const up = below < want && above > below;
    const maxHeight = Math.max(140, Math.min(340, up ? above : below));
    setPos(up ? { left, width, bottom: vh - r.top + 6, maxHeight } : { left, width, top: r.bottom + 6, maxHeight });
  }, [opts.length]);

  const show = useCallback(() => {
    if (disabled) return;
    const isSheet = window.matchMedia(SHEET_QUERY).matches;
    setSheet(isSheet);
    setActive(selIndex);
    if (!isSheet) place();
    setOpen(true);
  }, [disabled, selIndex, place]);

  const hide = useCallback((focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus({ preventScroll: true });
  }, []);

  const pick = (i: number) => {
    const o = opts[i];
    if (!o) return;
    if (value === undefined) setInner(o.value);
    if (o.value !== current) onChange?.(o.value);
    hide();
  };

  // Keep the list attached to the field while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open || sheet) return;
    let raf = 0;
    const re = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("resize", re);
    window.addEventListener("scroll", re, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", re); window.removeEventListener("scroll", re, true); };
  }, [open, sheet, place]);

  // Close on a click anywhere else. (Phones use the sheet's own backdrop instead, so the
  // closing tap can't fall through and press a link underneath.)
  useEffect(() => {
    if (!open || sheet) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || list.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open, sheet]);

  // Phones: stop the page scrolling behind the sheet.
  useEffect(() => {
    if (!open || !sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open, sheet]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function onKey(e: React.KeyboardEvent) {
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) { e.preventDefault(); show(); }
      return;
    }
    if (k === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); return; }
    if (k === "Tab") { setOpen(false); return; }
    if (k === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(opts.length - 1, a + 1)); return; }
    if (k === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); return; }
    if (k === "Home" || k === "PageUp") { e.preventDefault(); setActive(0); return; }
    if (k === "End" || k === "PageDown") { e.preventDefault(); setActive(opts.length - 1); return; }
    if (k === "Enter" || k === " ") { e.preventDefault(); pick(active); return; }
    if (k.length === 1 && /\S/.test(k)) {
      // Type the first letters of an option to jump to it.
      const now = Date.now();
      const t = typed.current;
      t.text = now - t.at > 600 ? k.toLowerCase() : t.text + k.toLowerCase();
      t.at = now;
      const hit = opts.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
      if (hit >= 0) setActive(hit);
    }
  }

  const listbox = (
    <ul
      ref={list}
      id={`${uid}-list`}
      role="listbox"
      aria-labelledby={`${uid}-lbl`}
      className="dd-list"
      tabIndex={-1}
      onMouseDown={(e) => e.preventDefault() /* keep focus on the field */}
    >
      {opts.map((o, i) => (
        <li
          key={o.value + i}
          id={`${uid}-o${i}`}
          data-i={i}
          role="option"
          aria-selected={i === selIndex}
          data-active={i === active || undefined}
          className="dd-opt"
          onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
          onClick={() => pick(i)}
        >
          <span className="dd-opt-text">
            {o.label}
            {o.hint && <small>{o.hint}</small>}
          </span>
          <svg className="dd-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`dd dd-${variant}${open ? " is-open" : ""} ${className}`}>
      <span id={`${uid}-lbl`} hidden>{label}</span>
      <button
        ref={btn}
        id={uid}
        type="button"
        className="dd-btn"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-labelledby={`${uid}-lbl ${uid}-val`}
        aria-activedescendant={open ? `${uid}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKey}
      >
        <span id={`${uid}-val`} className="dd-val">{selected?.label ?? ""}</span>
        <svg className="dd-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      {open &&
        createPortal(
          sheet ? (
            <div className="dd-sheet-wrap">
              <div className="dd-scrim" onClick={() => hide()} />
              <div className="dd-sheet" role="dialog" aria-modal="true" aria-labelledby={`${uid}-lbl`}>
                <div className="dd-sheet-head">
                  <strong>{label}</strong>
                  <button type="button" className="dd-sheet-x" aria-label="Close" onClick={() => hide()}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </div>
                {listbox}
              </div>
            </div>
          ) : (
            <div className="dd-pop" style={pos}>{listbox}</div>
          ),
          document.body
        )}
    </div>
  );
}
