"use client";
import { useEffect, useState } from "react";
import { shortlist, toast } from "@/lib/shortlist";
import { I } from "../icons";

export function SaveButton({ slug, title, variant = "icon" }: { slug: string; title: string; variant?: "icon" | "button" }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(shortlist.has(slug));
    f();
    window.addEventListener("shortlist-change", f);
    return () => window.removeEventListener("shortlist-change", f);
  }, [slug]);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const now = shortlist.toggle(slug);
    if (now) toast(`Saved "${title}" to your shortlist`, "ok", { href: "/shortlist", label: "View" });
    else toast(`Removed "${title}" from your shortlist`);
  };

  if (variant === "button")
    return (
      <button type="button" className="btn btn-outline btn-block" aria-pressed={on} onClick={click}>
        <I n="heart" className={on ? "i i-fill" : "i"} /> {on ? "Saved to shortlist" : "Save to shortlist"}
      </button>
    );
  return (
    <button type="button" className="pcard-save" aria-pressed={on} aria-label={on ? `Remove ${title} from shortlist` : `Save ${title} to shortlist`} onClick={click}>
      <I n="heart" />
    </button>
  );
}
