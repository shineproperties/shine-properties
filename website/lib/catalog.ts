import type { Category, ListQuery, ListResult, Property } from "./types";

/**
 * In-memory property catalog.
 *
 * The whole published inventory (a few hundred rows at most) is fetched from the
 * database ONCE per cache cycle. Every listing, filter, search, sort and detail
 * page is then answered from these indexes with zero database calls:
 *
 *  - bySlug        Map<slug, Property>                O(1) detail-page lookup
 *  - byCategory    Category → index list (pre-sorted)  O(k) category scans
 *  - tokens        inverted index token → Set<index>  O(1) per search word
 *  - sortedTokens  sorted token list                   O(log n) prefix search ("kan" → "kanakia")
 *  - byPrice       indexes sorted by price             O(log n) budget range via binary search,
 *                                                      O(n) price sort with no re-sorting
 *  - byNewest      indexes sorted by created_at        O(n) "newest" sort with no re-sorting
 *
 * Filters intersect candidate sets using a Uint8Array bitmask, so a query costs
 * O(n) in the worst case and never O(n log n).
 */
export class Catalog {
  readonly all: Property[];
  readonly bySlug = new Map<string, Property>();
  readonly byCategory: Record<Category, number[]> = { new: [], resale: [], rent: [] };
  private readonly tokens = new Map<string, Set<number>>();
  private readonly sortedTokens: string[];
  private readonly byPrice: number[];
  private readonly byNewest: number[];
  readonly localityCounts = new Map<string, number>();

  constructor(rows: Property[]) {
    // Default ("featured") order: featured first, then admin sort order, then newest.
    this.all = [...rows].sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        a.sort_order - b.sort_order ||
        b.created_at.localeCompare(a.created_at)
    );

    this.all.forEach((p, i) => {
      this.bySlug.set(p.slug, p);
      this.byCategory[p.category]?.push(i);
      this.localityCounts.set(p.locality, (this.localityCounts.get(p.locality) || 0) + 1);
      const text = [p.title, p.locality, p.builder, p.configurations, p.address, ...p.amenities].join(" ");
      for (const t of tokenize(text)) {
        let set = this.tokens.get(t);
        if (!set) this.tokens.set(t, (set = new Set()));
        set.add(i);
      }
    });

    this.sortedTokens = [...this.tokens.keys()].sort();
    const idx = this.all.map((_, i) => i);
    this.byPrice = idx
      .filter((i) => this.all[i].price != null)
      .sort((a, b) => (this.all[a].price as number) - (this.all[b].price as number));
    this.byNewest = [...idx].sort((a, b) => this.all[b].created_at.localeCompare(this.all[a].created_at));
  }

  get(slug: string): Property | undefined {
    return this.bySlug.get(slug);
  }

  count(category?: Category): number {
    return category ? this.byCategory[category].length : this.all.length;
  }

  /** First index in byPrice whose price is > value (so everything before it is <= value). */
  private upperBound(value: number): number {
    let lo = 0, hi = this.byPrice.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if ((this.all[this.byPrice[mid]].price as number) <= value) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  /** All indexes whose tokens start with `prefix`, found by binary search on the sorted token list. */
  private prefixMatches(prefix: string): Set<number> {
    const out = new Set<number>();
    let lo = 0, hi = this.sortedTokens.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.sortedTokens[mid] < prefix) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < this.sortedTokens.length && this.sortedTokens[i].startsWith(prefix); i++) {
      for (const n of this.tokens.get(this.sortedTokens[i])!) out.add(n);
    }
    return out;
  }

  query(q: ListQuery): ListResult {
    const n = this.all.length;
    const mask = new Uint8Array(n);

    // 1. Seed candidates from the narrowest index available.
    if (q.category) this.byCategory[q.category].forEach((i) => (mask[i] = 1));
    else mask.fill(1);

    // 2. Budget range. A listing matches when its price range overlaps the budget
    //    (a project "₹75 L – ₹1.45 Cr" fits a "₹1 Cr – ₹1.5 Cr" budget).
    //    Binary search finds the last starting price <= max; only those rows are checked.
    if (q.min != null || q.max != null) {
      const inRange = new Uint8Array(n);
      const end = q.max != null ? this.upperBound(q.max) : this.byPrice.length;
      for (let k = 0; k < end; k++) {
        const i = this.byPrice[k];
        const p = this.all[i];
        const top = Math.max(p.price as number, p.price_max ?? 0);
        if (q.min == null || top >= q.min) inRange[i] = 1;
      }
      for (let i = 0; i < n; i++) mask[i] &= inRange[i];
    }
    // Sale budgets on the all-properties page shouldn't pull in monthly rents.
    if (q.saleOnly) this.byCategory.rent.forEach((i) => (mask[i] = 0));

    // 3. Text search: every word must match (AND), each word by prefix.
    //    "2 bhk" / "2bhk" typed in the box works as a bedroom filter instead of matching any "2".
    let text = q.q || "";
    let bhk = q.bhk;
    const bm = text.match(/(\d)\s*\+?\s*bhk\b/i);
    if (bm) {
      bhk = bhk ?? Number(bm[1]);
      text = text.replace(bm[0], " ");
    }
    if (text.trim()) {
      for (const word of tokenize(text)) {
        const hits = this.prefixMatches(word);
        for (let i = 0; i < n; i++) if (mask[i] && !hits.has(i)) mask[i] = 0;
      }
    }

    // 4. Cheap per-row predicates.
    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      const p = this.all[i];
      if (q.locality && p.locality !== q.locality) mask[i] = 0;
      else if (bhk) {
        const lo = p.bhk_min ?? 0, hi = p.bhk_max ?? lo;
        const want = bhk;
        if (want >= 4 ? hi < 4 : want < lo || want > hi) mask[i] = 0;
      }
    }

    // 5. Ordered walk over a pre-sorted index — no sorting at query time.
    const order =
      q.sort === "price-asc" ? this.byPrice
      : q.sort === "price-desc" ? [...this.byPrice].reverse()
      : q.sort === "newest" ? this.byNewest
      : null;
    const matched: number[] = [];
    if (order) {
      for (const i of order) if (mask[i]) matched.push(i);
      // Rows without a price go last for price sorts.
      if (q.sort !== "newest") for (let i = 0; i < n; i++) if (mask[i] && this.all[i].price == null) matched.push(i);
    } else {
      for (let i = 0; i < n; i++) if (mask[i]) matched.push(i);
    }

    // 6. Pagination.
    const perPage = q.perPage || 12;
    const total = matched.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const page = Math.min(Math.max(1, q.page || 1), pages);
    const items = matched.slice((page - 1) * perPage, page * perPage).map((i) => this.all[i]);
    return { items, total, page, pages, perPage };
  }

  similar(p: Property, limit = 4): Property[] {
    const scored: { s: number; x: Property }[] = [];
    for (const x of this.all) {
      if (x.id === p.id) continue;
      let s = 0;
      if (x.category === p.category) s += 4;
      if (x.locality === p.locality) s += 2;
      if (x.bhk_min != null && p.bhk_min != null && Math.abs(x.bhk_min - p.bhk_min) <= 1) s += 1;
      if (x.price && p.price && Math.abs(x.price - p.price) / p.price < 0.3) s += 1;
      if (s > 0) scored.push({ s, x });
    }
    // Partial selection would be O(n·k); n is small, a sort is clearer.
    return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((o) => o.x);
  }
}

const STOP = new Set(["the", "a", "an", "in", "at", "of", "and", "for", "with", "to", "near", "flat", "flats"]);

export function tokenize(s: string): string[] {
  return [...new Set(
    s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/(\d)(\p{L})/gu, "$1 $2").replace(/(\p{L})(\d)/gu, "$1 $2").split(/\s+/)
      .filter((t) => t.length > 0 && !STOP.has(t))
  )];
}

/* Memoise one catalog per data version, so the indexes are built once per cache cycle, not per request. */
let memo: { key: string; catalog: Catalog } | null = null;
export function catalogFor(rows: Property[]): Catalog {
  let latest = "";
  for (const r of rows) if (r.updated_at > latest) latest = r.updated_at;
  const key = `${rows.length}:${latest}`;
  if (!memo || memo.key !== key) memo = { key, catalog: new Catalog(rows) };
  return memo.catalog;
}
