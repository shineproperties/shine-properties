"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { shortlist } from "@/lib/shortlist";
import { I } from "../icons";

/** Heart in the header that opens the visitor's saved homes, with a live count. */
export function ShortlistLink() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN(shortlist.all().length);
    f();
    window.addEventListener("shortlist-change", f);
    return () => window.removeEventListener("shortlist-change", f);
  }, []);
  return (
    <Link href="/shortlist" className="header-saved" aria-label={n ? `Shortlist, ${n} saved` : "Shortlist"} data-has={n > 0}>
      <I n="heart" />
      <span className="saved-label">Shortlist</span>
      {n > 0 && <span className="saved-count num" aria-hidden="true">{n > 99 ? "99+" : n}</span>}
    </Link>
  );
}
