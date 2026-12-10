"use client";
import { useEffect, useState } from "react";

/** Worked out in the browser (India time) so cached pages still show the live open/closed state. */
export function OpenStatus({ hours }: { hours: Record<string, [number, number] | null> }) {
  const [st, setSt] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value;
    const day = ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as Record<string, number>)[get("weekday") || "Sun"] ?? 0;
    const hour = (Number(get("hour")) % 24) + Number(get("minute")) / 60;
    const fmt = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;
    document.querySelectorAll(`.hours tr[data-day="${day}"]`).forEach((r) => r.classList.add("today"));
    const today = hours[String(day)];
    if (today && hour >= today[0] && hour < today[1]) return setSt({ open: true, text: `Open now, until ${fmt(today[1])}` });
    for (let i = 0; i < 7; i++) {
      const d = (day + i) % 7;
      const h = hours[String(d)];
      if (!h) continue;
      if (i === 0 && hour < h[0]) return setSt({ open: false, text: `Closed now, opens at ${fmt(h[0])}` });
      if (i === 0) continue;
      const name = i === 1 ? "tomorrow" : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d];
      return setSt({ open: false, text: `Closed now, opens ${name} at ${fmt(h[0])}` });
    }
    setSt({ open: false, text: "Closed" });
  }, [hours]);
  // Reserve the space so nothing shifts when the status appears.
  return (
    <span className="status" aria-live="polite">
      <span className={`status-dot${st && !st.open ? " closed" : ""}`} style={{ visibility: st ? "visible" : "hidden" }} aria-hidden="true" />
      <span style={{ visibility: st ? "visible" : "hidden" }}>{st?.text || "Office hours"}</span>
    </span>
  );
}
