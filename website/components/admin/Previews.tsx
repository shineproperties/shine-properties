"use client";
import type { Settings } from "@/lib/types";

/** Same markup and CSS as the live banner, so what you see here is what visitors see. */
export function TopMarqueePreview({ marquee }: { marquee: Settings["marquee"] }) {
  const items = marquee.items.filter((i) => i.text.trim());
  if (!marquee.enabled) return <p className="help" style={{ padding: 14, background: "var(--concrete)", borderRadius: 6 }}>The banner is switched off, so it won't show on the website.</p>;
  if (!items.length) return <p className="help" style={{ padding: 14, background: "var(--concrete)", borderRadius: 6 }}>Add a message below to see the preview.</p>;
  const group = Array.from({ length: Math.max(1, Math.ceil(8 / items.length)) }, () => items).flat();
  const width = group.reduce((w, it) => w + it.text.length * 7.5 + 56, 0);
  const dur = Math.max(12, Math.round(width / Math.max(10, marquee.speed)));
  const G = ({ hidden }: { hidden?: boolean }) => <div className="ticker-group" aria-hidden={hidden || undefined}>{group.map((it, i) => <span key={i} className="ticker-item">{it.text}</span>)}</div>;
  return <div className="ticker ticker-preview"><div className="ticker-track" style={{ ["--dur" as string]: `${dur}s` }}><G /><G hidden /></div></div>;
}
