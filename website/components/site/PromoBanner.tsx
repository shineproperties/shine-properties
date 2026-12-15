"use client";
import { useEffect, useState } from "react";
import type { PromoPoint, Settings } from "@/lib/types";
import { I } from "@/components/icons";

const INTERVAL = 5000;

/** "Buy homes *directly* with builders" → the starred word sits on a yellow tag. */
function highlight(text: string) {
  return text.split(/(\*[^*]+\*)/).map((part, n) =>
    part.startsWith("*") && part.endsWith("*") && part.length > 2
      ? <mark key={n} className="promo-tag">{part.slice(1, -1)}</mark>
      : part,
  );
}

function Items({ items, variant }: { items: PromoPoint[]; variant: "claim" | "stat" }) {
  return (
    <ul className={`promo-items promo-${variant}`}>
      {items.map((x) => (
        <li key={x.title + x.text}>
          <span className="promo-icon" aria-hidden="true"><I n={x.icon} /></span>
          <strong>{x.title}</strong>
          {x.text && <em className="promo-tag">{x.text}</em>}
        </li>
      ))}
    </ul>
  );
}

/**
 * Side banner on every new-project page, like a tall ad slot.
 * Panel 1: heading + the promises. Panel 2: the numbers.
 * The two swap every 5 seconds (paused on hover/focus). With reduced
 * motion both panels are shown one under the other. Text: Admin → Settings.
 */
export function PromoBanner({ promo }: { promo: Settings["promo"] }) {
  const points = (promo?.points || []).filter((x) => x.title.trim());
  const stats = (promo?.stats || []).filter((x) => x.title.trim());
  const panels = (points.length ? 1 : 0) + (stats.length ? 1 : 0);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (still || paused || panels < 2) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % 2), INTERVAL);
    return () => window.clearInterval(t);
  }, [still, paused, panels]);

  if (!promo?.enabled || !panels) return null;
  const rotate = !still && panels === 2;
  const show = (n: number) => !rotate || i === n;

  return (
    <section
      className={`promo${rotate ? "" : " promo-still"}`}
      aria-label="Why buy with Shine Properties"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="promo-stage">
        {points.length > 0 && (
          <div className={`promo-panel${show(0) ? " on" : ""}`} aria-hidden={!show(0)}>
            {promo.title && <h2 className="promo-title">{highlight(promo.title)}</h2>}
            <Items items={points} variant="claim" />
          </div>
        )}
        {stats.length > 0 && (
          <div className={`promo-panel${show(1) ? " on" : ""}`} aria-hidden={!show(1)}>
            <Items items={stats} variant="stat" />
          </div>
        )}
      </div>
      {rotate && (
        <div className="promo-dots">
          {["Our promise", "Our numbers"].map((label, n) => (
            <button key={label} type="button" aria-label={`Show ${label.toLowerCase()}`} aria-current={i === n} onClick={() => setI(n)} />
          ))}
        </div>
      )}
    </section>
  );
}
