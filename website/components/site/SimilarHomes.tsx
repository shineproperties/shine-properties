"use client";
import { useEffect, useState } from "react";
import type { Property } from "@/lib/types";
import { PropertyCard } from "./PropertyCard";

/**
 * "Similar homes": gets a pool of the closest matches and shows a random few,
 * so each visit surfaces different listings. The server renders the first few
 * (fast first paint, good for search engines); the browser then reshuffles.
 */
export function SimilarHomes({ pool, show = 4 }: { pool: Property[]; show?: number }) {
  const [items, setItems] = useState(() => pool.slice(0, show));

  useEffect(() => {
    const a = [...pool];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    setItems(a.slice(0, show));
  }, [pool, show]);

  return <div className="pgrid">{items.map((x) => <PropertyCard key={x.id} p={x} />)}</div>;
}
