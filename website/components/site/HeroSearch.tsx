"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CUSTOM, parseAmount } from "@/lib/budgets";
import { I } from "../icons";
import { Dropdown } from "../ui/Dropdown";
import { SearchInput } from "../ui/SearchInput";
import { ANY_BUDGET, BudgetPicker, type BudgetValue } from "../ui/BudgetPicker";

// Same order as the office's current site: Project, For rent, For sale.
const BHK = [["", "Any size"], ["1", "1 BHK"], ["2", "2 BHK"], ["3", "3 BHK"], ["4", "4 BHK or more"]] as const;
const TABS = [["new", "Project", "/new-projects"], ["rent", "For rent", "/rent"], ["resale", "For sale", "/resale"]] as const;

export function HeroSearch({ localities }: { localities: string[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("new");
  const [budget, setBudget] = useState<BudgetValue>(ANY_BUDGET);
  const [busy, setBusy] = useState(false);
  const rent = tab === "rent";

  function switchTab(k: (typeof TABS)[number][0]) {
    // Rent and sale budgets are on different scales, so a budget doesn't carry across.
    if ((k === "rent") !== rent) setBudget(ANY_BUDGET);
    setTab(k);
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const qs = new URLSearchParams();
    for (const k of ["q", "locality", "bhk"]) {
      const v = String(f.get(k) || "").trim();
      if (v) qs.set(k, v);
    }
    if (budget.budget === CUSTOM) {
      const a = parseAmount(budget.min), b = parseAmount(budget.max);
      if (a != null) qs.set("min", String(a));
      if (b != null) qs.set("max", String(b));
    } else if (budget.budget) qs.set("budget", budget.budget);
    setBusy(true);
    const path = TABS.find((t) => t[0] === tab)![2];
    router.push(`${path}${qs.size ? `?${qs}` : ""}`);
  }

  return (
    <form className="search" onSubmit={submit} role="search" aria-label="Find a property">
      <div className="search-tabs" role="group" aria-label="Type of property">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => switchTab(k)}>{l}</button>
        ))}
      </div>
      <div className="search-grid">
        <div className="search-field search-key">
          <SearchInput id="s-q" name="q" label="Search" variant="hero" placeholder="Project, builder or area" />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-loc">Location</label>
          <Dropdown id="s-loc" name="locality" label="Location" variant="field" options={[["", "All of Mira Road"], ...localities.map((l) => [l, l] as const)]} />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-bhk">Bedrooms</label>
          <Dropdown id="s-bhk" name="bhk" label="Bedrooms" variant="field" options={BHK} />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-budget">{rent ? "Monthly rent" : "Budget"}</label>
          <BudgetPicker id="s-budget" label={rent ? "Monthly rent" : "Budget"} variant="field" rent={rent} value={budget} onChange={setBudget} />
        </div>
        <button className="btn btn-sun search-submit" type="submit" disabled={busy}>
          <I n="search" /> {busy ? "Searching…" : "Search"}
        </button>
      </div>
    </form>
  );
}
