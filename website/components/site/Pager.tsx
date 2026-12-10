import Link from "next/link";
import { I } from "../icons";

/** Numbered pages with gaps: 1 … 4 5 [6] 7 8 … 20. Plain links, so search engines can crawl every page. */
export function Pager({ page, pages, base, params }: { page: number; pages: number; base: string; params: Record<string, string> }) {
  if (pages <= 1) return null;
  const href = (n: number) => {
    const qs = new URLSearchParams(params);
    if (n > 1) qs.set("page", String(n)); else qs.delete("page");
    const s = qs.toString();
    return `${base}${s ? `?${s}` : ""}`;
  };
  const nums: (number | "gap")[] = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) nums.push(n);
    else if (nums[nums.length - 1] !== "gap") nums.push("gap");
  }
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} rel="prev" aria-label="Previous page"><I n="left" /><span className="lbl">Previous</span></Link> : null}
      {nums.map((n, i) =>
        n === "gap" ? <span key={`g${i}`} className="gap" aria-hidden="true">…</span>
        : n === page ? <span key={n} aria-current="page">{n}</span>
        : <Link key={n} href={href(n)} aria-label={`Page ${n}`}>{n}</Link>
      )}
      {page < pages ? <Link href={href(page + 1)} rel="next" aria-label="Next page"><span className="lbl">Next</span><I n="right" /></Link> : null}
    </nav>
  );
}
