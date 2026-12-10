"use client";
import { useRouter } from "next/navigation";
import { I } from "../icons";

/** Goes back if the visitor came from another page on this site; otherwise opens the sensible parent page. */
export function BackButton({ fallback, label = "Back" }: { fallback: string; label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="back-btn"
      onClick={() => {
        const sameSite = document.referrer && new URL(document.referrer).origin === location.origin;
        if (sameSite && history.length > 1) router.back();
        else router.push(fallback);
      }}
    >
      <I n="back" /> {label}
    </button>
  );
}
