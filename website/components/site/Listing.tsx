import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog, getSettings } from "@/lib/data";
import { CATEGORY_META, PER_PAGE } from "@/lib/config";
import { budgetFromParams } from "@/lib/budgets";
import { breadcrumbSchema, listSchema, pageMeta } from "@/lib/seo";
import type { Category, ListQuery } from "@/lib/types";
import { PropertyCard } from "./PropertyCard";
import { Filters } from "./Filters";
import { Pager } from "./Pager";
import { Cta, JsonLd, PageHead } from "./Blocks";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

const COPY: Record<Category | "all", { path: string; h1: string; title: string; desc: string; lede: string }> = {
  new: {
    path: "/new-projects",
    h1: "New projects in Mira Road",
    title: "New projects in Mira Road East · 1, 2 & 3 BHK new launches",
    desc: "Browse new residential projects in Mira Road East — under-construction and ready-possession 1, 2, 3 & 4 BHK homes with MahaRERA details, carpet areas and prices.",
    lede: "Launches and ready-possession towers, compared on carpet area, price and possession.",
  },
  resale: {
    path: "/resale",
    h1: "Resale flats in Mira Road",
    title: "Resale flats for sale in Mira Road East",
    desc: "Verified resale 1, 2 & 3 BHK flats for sale in Mira Road East. Title and society papers checked before you pay a token.",
    lede: "Ready-to-move homes with title, society NOC and charges checked before you pay.",
  },
  rent: {
    path: "/rent",
    h1: "Flats for rent in Mira Road",
    title: "Flats for rent in Mira Road East · Furnished & semi-furnished",
    desc: "Furnished and semi-furnished 1, 2 & 3 BHK flats for rent in Mira Road East. Leave and licence agreement and police verification handled.",
    lede: "Homes for families and professionals, with agreement and police verification handled.",
  },
  all: {
    path: "/properties",
    h1: "All properties in Mira Road",
    title: "Properties in Mira Road East · New projects, resale & rent",
    desc: "All properties listed by Shine Properties in Mira Road East — new projects, resale flats and rentals in one place.",
    lede: "New projects, resale flats and rentals across Mira Road East, all in one place.",
  },
};

export function listingMeta(cat: Category | "all", sp: SP): Metadata {
  const c = COPY[cat];
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const filtered = ["q", "bhk", "budget", "min", "max", "locality", "sort"].some((k) => one(sp[k]));
  const meta = pageMeta({
    title: page > 1 ? `${c.title} — Page ${page}` : c.title,
    description: c.desc,
    path: page > 1 ? `${c.path}?page=${page}` : c.path,
    // Filtered combinations are useful for people but duplicate content for Google.
    noindex: filtered,
  });
  return meta;
}

export async function Listing({ category, sp }: { category?: Category; sp: SP }) {
  const [catalog, s] = await Promise.all([getCatalog(), getSettings()]);
  const key = category || "all";
  const c = COPY[key];

  const { min, max } = budgetFromParams((k) => one(sp[k]));
  const bhk = Number(one(sp.bhk)) || undefined;
  const sort = (["price-asc", "price-desc", "newest"].includes(one(sp.sort)) ? one(sp.sort) : "featured") as ListQuery["sort"];
  const res = catalog.query({
    category,
    q: one(sp.q) || undefined,
    locality: one(sp.locality) || undefined,
    bhk,
    min,
    max,
    saleOnly: !category && (min != null || max != null),
    sort,
    page: Number(one(sp.page)) || 1,
    perPage: PER_PAGE,
  });

  const params: Record<string, string> = {};
  for (const k of ["q", "bhk", "budget", "min", "max", "locality", "sort"]) if (one(sp[k])) params[k] = one(sp[k]);
  const from = res.total ? (res.page - 1) * res.perPage + 1 : 0;
  const to = Math.min(res.total, res.page * res.perPage);

  const tabs: [string, string, string, number][] = [
    ["/new-projects", "New projects", "New", catalog.count("new")],
    ["/resale", "Resale", "Resale", catalog.count("resale")],
    ["/rent", "Rent", "Rent", catalog.count("rent")],
    ["/properties", "All properties", "All", catalog.count()],
  ];

  return (
    <>
      <PageHead trail={[{ name: "Home", href: "/" }, { name: category ? CATEGORY_META[category].plural : "All properties" }]} title={c.h1} lede={c.lede}>
        <nav className="tabs" aria-label="Type of property">
          {tabs.map(([href, label, short, n]) => (
            <Link key={href} href={href} aria-current={href === c.path ? "page" : undefined} scroll={false}><span className="long">{label}</span><span className="short">{short}</span><span className="count num">{n}</span></Link>
          ))}
        </nav>
      </PageHead>

      <Suspense fallback={<div className="filters"><div className="wrap filters-row" style={{ height: 70 }} /></div>}>
        <Filters localities={s.localities} rent={category === "rent"} />
      </Suspense>

      <section className="results" id="results" aria-live="polite">
        <div className="wrap">
          <div className="result-bar">
            <p>{res.total ? <>Showing <b className="num">{from}–{to}</b> of <b className="num">{res.total}</b> {res.total === 1 ? "property" : "properties"}</> : "No properties match these filters"}</p>
            {res.pages > 1 && <p className="num">Page {res.page} of {res.pages}</p>}
          </div>
          <h2 className="sr-only">Results</h2>
          {res.items.length ? (
            <div className="pgrid">
              {res.items.map((p, i) => <PropertyCard key={p.id} p={p} priority={i < 2} />)}
            </div>
          ) : (
            <div className="empty">
              <h2>No homes match these filters</h2>
              <p>Try a wider budget or another area. Or tell us what you need: many homes are never listed online.</p>
              <div className="btns">
                <Link className="btn" href={c.path}>Clear filters</Link>
                <Link className="btn btn-outline" href="/contact">Send your requirement</Link>
              </div>
            </div>
          )}
          <Pager page={res.page} pages={res.pages} base={c.path} params={params} />
        </div>
      </section>

      <Cta s={s} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: c.h1, path: c.path }])} />
      {res.items.length > 0 && <JsonLd data={listSchema(res.items, c.h1, c.path)} />}
    </>
  );
}
