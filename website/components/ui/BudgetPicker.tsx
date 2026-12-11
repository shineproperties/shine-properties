"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BUDGETS, CUSTOM, parseAmount } from "@/lib/budgets";
import { inr } from "@/lib/format";

/**
 * Budget choice: ready-made ranges, or the visitor's own minimum and maximum.
 * Amounts can be typed the way people say them ("60 lakh", "1.2 cr", "25000"),
 * and the exact rupee figure shows as they type.
 * Desktop: a panel under the field. Phones: a sheet from the bottom of the screen.
 */
export type BudgetValue = { budget: string; min: string; max: string };
export const ANY_BUDGET: BudgetValue = { budget: "", min: "", max: "" };

const SHEET_QUERY = "(max-width: 640px)";
const money = (n: number, rent: boolean) => inr(n, !rent);

/** What the field shows: "Any budget", a range label, or the visitor's own range. */
export function budgetLabel(v: BudgetValue, rent: boolean): string {
  if (v.budget === CUSTOM) {
    const a = parseAmount(v.min), b = parseAmount(v.max);
    if (a != null && b != null) return `${money(a, rent)} – ${money(b, rent)}`;
    if (a != null) return `From ${money(a, rent)}`;
    if (b != null) return `Up to ${money(b, rent)}`;
    return "Any budget";
  }
  return BUDGETS[rent ? "rent" : "sale"].find((x) => x[0] === v.budget)?.[1] || "Any budget";
}

type Props = {
  id: string;
  label: string;
  rent: boolean;
  value: BudgetValue;
  onChange: (v: BudgetValue) => void;
  /** "field": inside the home search bar. "ctl": bordered, for the listing filter bar. */
  variant?: "field" | "ctl";
};

export function BudgetPicker({ id, label, rent, value, onChange, variant = "ctl" }: Props) {
  const auto = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [err, setErr] = useState("");
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const presets = BUDGETS[rent ? "rent" : "sale"].filter((x) => x[0]);
  const minN = parseAmount(min), maxN = parseAmount(max);
  const headId = `${auto}-head`;

  const place = useCallback(() => {
    const b = btn.current;
    if (!b) return;
    const anchor = (b.closest("[data-dd-anchor]") as HTMLElement) || b;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const width = Math.min(380, vw - 16);
    const left = Math.min(Math.max(8, r.left), vw - width - 8);
    const below = vh - r.bottom - 12, above = r.top - 12;
    const up = below < 360 && above > below;
    setPos(up ? { left, width, bottom: vh - r.top + 6, maxHeight: above } : { left, width, top: r.bottom + 6, maxHeight: Math.max(260, below) });
  }, []);

  const show = () => {
    setMin(value.budget === CUSTOM ? value.min : "");
    setMax(value.budget === CUSTOM ? value.max : "");
    setErr("");
    const isSheet = window.matchMedia(SHEET_QUERY).matches;
    setSheet(isSheet);
    if (!isSheet) place();
    setOpen(true);
  };

  const hide = useCallback((focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus({ preventScroll: true });
  }, []);

  const choose = (v: BudgetValue) => {
    onChange(v);
    hide();
  };

  function applyCustom() {
    if (min.trim() && minN == null) return setErr("Minimum isn't a number. Try 60 lakh, 1.2 cr or 25000.");
    if (max.trim() && maxN == null) return setErr("Maximum isn't a number. Try 60 lakh, 1.2 cr or 25000.");
    if (minN == null && maxN == null) return choose(ANY_BUDGET);
    // Typed the wrong way round: swap rather than complain.
    if (minN != null && maxN != null && minN > maxN) return choose({ budget: CUSTOM, min: max, max: min });
    choose({ budget: CUSTOM, min, max });
  }

  // Move focus into the panel: the chosen range, or the first box for a custom range.
  useEffect(() => {
    if (!open) return;
    const p = panel.current;
    const target =
      value.budget === CUSTOM
        ? p?.querySelector<HTMLElement>("input")
        : p?.querySelector<HTMLElement>('[aria-pressed="true"]') || p?.querySelector<HTMLElement>(".bp-chip");
    target?.focus({ preventScroll: true });
  }, [open, value.budget]);

  // Follow the field while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open || sheet) return;
    let raf = 0;
    const re = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("resize", re);
    window.addEventListener("scroll", re, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", re); window.removeEventListener("scroll", re, true); };
  }, [open, sheet, place]);

  // Close on a click elsewhere (desktop). Phones close with the sheet's backdrop.
  useEffect(() => {
    if (!open || sheet) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || panel.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open, sheet]);

  useEffect(() => {
    if (!open || !sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open, sheet]);

  function onPanelKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); }
  }

  const preview = (n: number | null, raw: string) =>
    !raw.trim() ? null : n != null ? <span className="bp-ok">{inr(n, false)}</span> : <span className="bp-bad">Not a number</span>;

  const body = (
    <div ref={panel} className="bp-body" onKeyDown={onPanelKey}>
      <div className="bp-chips" role="group" aria-label={rent ? "Monthly rent ranges" : "Price ranges"}>
        {presets.map(([v, l]) => (
          <button
            key={v}
            type="button"
            className="bp-chip"
            aria-pressed={value.budget === v}
            onClick={() => choose({ budget: v, min: "", max: "" })}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Not a <form>: the panel belongs to the search form, so Enter is handled here instead. */}
      <div
        className="bp-custom"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); e.stopPropagation(); applyCustom(); }
        }}
      >
        <p className="bp-or"><span>{rent ? "or set your own monthly rent" : "or set your own budget"}</span></p>
        <div className="bp-range">
          <div className="bp-field">
            <label htmlFor={`${auto}-min`}>Min</label>
            <input
              id={`${auto}-min`}
              className="bp-input"
              inputMode="decimal"
              autoComplete="off"
              value={min}
              onChange={(e) => { setMin(e.target.value); setErr(""); }}
              placeholder={rent ? "15000" : "60 lakh"}
              aria-invalid={!!min.trim() && minN == null}
              aria-describedby={`${auto}-help`}
            />
            {preview(minN, min)}
          </div>
          <span className="bp-to" aria-hidden="true">to</span>
          <div className="bp-field">
            <label htmlFor={`${auto}-max`}>Max</label>
            <input
              id={`${auto}-max`}
              className="bp-input"
              inputMode="decimal"
              autoComplete="off"
              value={max}
              onChange={(e) => { setMax(e.target.value); setErr(""); }}
              placeholder={rent ? "35000" : "1.2 cr"}
              aria-invalid={!!max.trim() && maxN == null}
              aria-describedby={`${auto}-help`}
            />
            {preview(maxN, max)}
          </div>
        </div>
        <p id={`${auto}-help`} className="bp-help">
          {rent ? "Rupees per month. Leave one empty for no limit." : "Type 60 lakh, 1.2 cr or a full number. Leave one empty for no limit."}
        </p>
        {err && <p className="bp-err" role="alert">{err}</p>}
        <div className="bp-foot">
          <button type="button" className="bp-clear" onClick={() => choose(ANY_BUDGET)}>Any budget</button>
          <button type="button" className="btn btn-sm bp-apply" onClick={applyCustom}>Use this range</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`dd dd-${variant} bp${open ? " is-open" : ""}`}>
      <span id={`${auto}-lbl`} hidden>{label}</span>
      <button
        ref={btn}
        id={id}
        type="button"
        className="dd-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${auto}-lbl ${auto}-val`}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => { if (!open && e.key === "ArrowDown") { e.preventDefault(); show(); } }}
      >
        <span id={`${auto}-val`} className="dd-val" data-set={value.budget ? "" : undefined}>{budgetLabel(value, rent)}</span>
        <svg className="dd-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open &&
        createPortal(
          sheet ? (
            <div className="dd-sheet-wrap">
              <div className="dd-scrim" onClick={() => hide()} />
              <div className="dd-sheet bp-sheet" role="dialog" aria-modal="true" aria-labelledby={headId}>
                <div className="dd-sheet-head">
                  <strong id={headId}>{label}</strong>
                  <button type="button" className="dd-sheet-x" aria-label="Close" onClick={() => hide()}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </div>
                {body}
              </div>
            </div>
          ) : (
            <div className="dd-pop bp-pop" style={pos} role="dialog" aria-labelledby={`${auto}-lbl`}>{body}</div>
          ),
          document.body
        )}
    </div>
  );
}
