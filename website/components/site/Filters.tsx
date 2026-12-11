"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { BUDGETS, CUSTOM, parseAmount } from "@/lib/budgets";
import { inr } from "@/lib/format";
import { I } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { SearchInput } from "../ui/SearchInput";
import { BudgetPicker } from "../ui/BudgetPicker";

const BHK = [["", "Any size"], ["1", "1 BHK"], ["2", "2 BHK"], ["3", "3 BHK"], ["4", "4 BHK or more"]] as const;
const SORTS = [["", "Recommended"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["newest", "Newest first"]] as const;

type Draft = { q: string; locality: string; bhk: string; budget: string; min: string; max: string; sort: string };

/** 6000000 → "60 lakh", 12000000 → "1.2 cr", rents stay as plain numbers. */
function words(raw: string | null, rent: boolean): string {
  const n = parseAmount(raw);
  if (n == null) return "";
  if (rent || n < 100000) return String(n);
  const t = (x: number) => String(Math.round(x * 100) / 100);
  return n >= 10000000 ? `${t(n / 10000000)} cr` : `${t(n / 100000)} lakh`;
}

/** What the URL currently shows, as editable form values. */
function fromUrl(sp: URLSearchParams, rent = false): Draft {
  const custom = !!(sp.get("min") || sp.get("max"));
  return {
    q: sp.get("q") || "",
    locality: sp.get("locality") || "",
    bhk: sp.get("bhk") || "",
    budget: custom ? CUSTOM : sp.get("budget") || "",
    min: words(sp.get("min"), rent),
    max: words(sp.get("max"), rent),
    sort: sp.get("sort") || "",
  };
}

/** The URL query for a set of choices. Same choices always give the same string. */
function toQuery(x: Draft): string {
  const qs = new URLSearchParams();
  if (x.q.trim()) qs.set("q", x.q.trim());
  if (x.locality) qs.set("locality", x.locality);
  if (x.bhk) qs.set("bhk", x.bhk);
  if (x.budget === CUSTOM) {
    const a = parseAmount(x.min), b = parseAmount(x.max);
    if (a != null) qs.set("min", String(a));
    if (b != null) qs.set("max", String(b));
  } else if (x.budget) qs.set("budget", x.budget);
  if (x.sort) qs.set("sort", x.sort);
  return qs.toString();
}

const money = (n: number, rent: boolean) => inr(n, !rent);

/**
 * Filter bar for the listing pages. Choices are collected first and applied
 * together with the Search button (or Enter), so the results don't jump on every pick.
 */
export function Filters({ localities, rent }: { localities: string[]; rent: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const applied = useMemo(() => fromUrl(new URLSearchParams(sp.toString()), rent), [sp, rent]);
  const [d, setD] = useState<Draft>(applied);
  const [err, setErr] = useState("");

  // Back/forward, tabs or a chip changed the URL: show what's applied.
  useEffect(() => { setD(applied); setErr(""); }, [applied]);
  useEffect(() => {
    document.getElementById("results")?.setAttribute("aria-busy", String(pending));
  }, [pending]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => ({ ...x, [k]: v })); if (err) setErr(""); };
  const budgets = BUDGETS[rent ? "rent" : "sale"];
  // Highlight Search when the choices differ from what's showing.
  const dirty = toQuery(d) !== toQuery(applied);

  function go(next: Draft) {
    const qs = toQuery(next);
    // A new search always starts at page 1.
    start(() => router.replace(`${path}${qs ? `?${qs}` : ""}`, { scroll: false }));
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    go(d);
  }

  // Applied filters as removable chips.
  const chips: { key: string; label: string; drop: Partial<Draft> }[] = [];
  if (applied.q) chips.push({ key: "q", label: `“${applied.q}”`, drop: { q: "" } });
  if (applied.locality) chips.push({ key: "loc", label: applied.locality, drop: { locality: "" } });
  if (applied.bhk) chips.push({ key: "bhk", label: BHK.find((b) => b[0] === applied.bhk)?.[1] || `${applied.bhk} BHK`, drop: { bhk: "" } });
  if (applied.budget === CUSTOM) {
    const a = parseAmount(applied.min), b = parseAmount(applied.max);
    const label = a != null && b != null ? `${money(a, rent)} – ${money(b, rent)}` : a != null ? `From ${money(a, rent)}` : b != null ? `Up to ${money(b, rent)}` : "";
    if (label) chips.push({ key: "range", label, drop: { budget: "", min: "", max: "" } });
  } else if (applied.budget) {
    chips.push({ key: "budget", label: budgets.find((b) => b[0] === applied.budget)?.[1] || "Budget", drop: { budget: "" } });
  }

  return (
    <div className="filters">
      <form className="wrap filters-form" role="search" aria-label="Filter properties" onSubmit={submit}>
        <div className="filters-row">
          <SearchInput id="f-q" label="Search by project, builder or area" placeholder="Project, builder, area or “2 BHK”" value={d.q} onChange={(v) => set("q", v)} />
          <Dropdown id="f-loc" label="Location" variant="ctl" value={d.locality} onChange={(v) => set("locality", v)} options={[["", "All locations"], ...localities.map((l) => [l, l] as const)]} />
          <Dropdown id="f-bhk" label="Bedrooms" variant="ctl" value={d.bhk} onChange={(v) => set("bhk", v)} options={BHK} />
          <BudgetPicker id="f-budget" label={rent ? "Monthly rent" : "Budget"} rent={rent} value={{ budget: d.budget, min: d.min, max: d.max }} onChange={(b) => { setD((x) => ({ ...x, ...b })); setErr(""); }} />
          <Dropdown id="f-sort" label="Sort by" variant="ctl" value={d.sort} onChange={(v) => set("sort", v)} options={SORTS} />
          <button type="submit" className="btn btn-sun filters-go" data-dirty={dirty || undefined} disabled={pending}>
            <I n="search" /> {pending ? "Searching…" : "Search"}
          </button>
        </div>

        {err && <p className="filters-err" role="alert"><I n="alert" /> {err}</p>}

        {chips.length > 0 && (
          <div className="chips-row" aria-label="Applied filters">
            {chips.map((c) => (
              <button key={c.key} type="button" className="fchip" onClick={() => go({ ...applied, ...c.drop })} aria-label={`Remove filter ${c.label}`}>
                {c.label} <I n="close" />
              </button>
            ))}
            <button type="button" className="fchip-clear" onClick={() => go({ ...fromUrl(new URLSearchParams()), sort: applied.sort })}>Clear all</button>
          </div>
        )}
      </form>
    </div>
  );
}
