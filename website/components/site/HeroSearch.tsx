"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BUDGETS } from "@/lib/budgets";
import { I } from "../icons";
import { Dropdown } from "../ui/Dropdown";

// Same order as the office's current site: Project, For rent, For sale.
const BHK = [["", "Any size"], ["1", "1 BHK"], ["2", "2 BHK"], ["3", "3 BHK"], ["4", "4 BHK or more"]] as const;
const SORTS = [["", "Recommended"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["newest", "Newest first"]] as const;
const TABS = [["new", "Project", "/new-projects"], ["rent", "For rent", "/rent"], ["resale", "For sale", "/resale"]] as const;

export function HeroSearch({ localities }: { localities: string[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("new");
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const qs = new URLSearchParams();
    for (const k of ["q", "locality", "bhk", "budget", "sort"]) {
      const v = String(f.get(k) || "").trim();
      if (v) qs.set(k, v);
    }
    setBusy(true);
    const path = TABS.find((t) => t[0] === tab)![2];
    router.push(`${path}${qs.size ? `?${qs}` : ""}`);
  }

  return (
    <form className="search" onSubmit={submit} role="search" aria-label="Find a property">
      <div className="search-tabs" role="group" aria-label="Type of property">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <div className="search-grid">
        <div className="search-field wide">
          <label htmlFor="s-q">Keyword</label>
          <input id="s-q" name="q" placeholder="Project, builder or area" autoComplete="off" enterKeyHint="search" />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-loc">Location</label>
          <Dropdown id="s-loc" name="locality" label="Location" variant="field" options={[["", "All of Mira Road"], ...localities.map((l) => [l, l] as const)]} />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-bhk">Bedrooms</label>
          <Dropdown id="s-bhk" name="bhk" label="Bedrooms" variant="field" options={BHK} />
        </div>
        <button type="button" className="search-more" aria-expanded={more} aria-controls="s-adv" onClick={() => setMore((m) => !m)}>
          <I n="grid" /> {more ? "Fewer filters" : "More filters"}
        </button>
        <button className="btn btn-sun search-submit" type="submit" disabled={busy}>
          <I n="search" /> {busy ? "Searching…" : "Search"}
        </button>
      </div>
      <div className="search-adv" id="s-adv" hidden={!more}>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-budget">Budget</label>
          <Dropdown key={tab} id="s-budget" name="budget" label="Budget" variant="field" options={BUDGETS[tab === "rent" ? "rent" : "sale"]} />
        </div>
        <div className="search-field" data-dd-anchor>
          <label htmlFor="s-sort">Sort by</label>
          <Dropdown id="s-sort" name="sort" label="Sort by" variant="field" options={SORTS} />
        </div>
      </div>
    </form>
  );
}
