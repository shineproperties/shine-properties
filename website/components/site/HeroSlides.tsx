"use client";
import { useEffect, useRef, useState } from "react";
import { imgUrl, srcSet } from "@/lib/img";

export type Slide = { image: string; title: string; subtitle: string };

const EVERY = 5000;
const WIDTHS = [640, 960, 1280, 1600, 1920, 2560, 3200];

/**
 * Home page banners. Photos crossfade and the headline changes every 5 seconds.
 * The search box below stays still. Pauses on hover, on keyboard focus and with the pause button;
 * with reduced motion it does not move on its own, but the dots still switch slides.
 */
export function HeroSlides({ slides, children }: { slides: Slide[]; children: React.ReactNode }) {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [still, setStill] = useState(false);
  const n = slides.length;
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (n < 2 || paused || hold || still) return;
    timer.current = window.setTimeout(() => setCur((c) => (c + 1) % n), EVERY);
    return () => window.clearTimeout(timer.current);
  }, [cur, n, paused, hold, still]);

  // Stop while the tab is hidden, so it doesn't race through slides when you come back.
  useEffect(() => {
    const vis = () => setHold(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Shine Properties highlights"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={(e) => { if ((e.target as Element).closest(".hero-text, .hero-dots")) setHold(true); }}
      onBlur={() => setHold(false)}
    >
      <div className="hero-bg">
        {slides.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            className={i === cur ? "on" : undefined}
            src={imgUrl(s.image, 1920, 82)}
            srcSet={srcSet(s.image, WIDTHS, 82)}
            sizes="100vw"
            alt=""
            width={1920}
            height={1080}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding={i === 0 ? "sync" : "async"}
          />
        ))}
      </div>
      <div className="wrap hero-inner">
        <div className="hero-text" aria-live={paused || still ? "polite" : "off"}>
          {slides.map((s, i) => {
            const H = i === 0 ? "h1" : "p";
            return (
              <div key={i} className={`hero-slide${i === cur ? " on" : ""}`} aria-hidden={i !== cur} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}>
                <H className="hero-title">{s.title}</H>
                <p className="hero-sub">{s.subtitle}</p>
              </div>
            );
          })}
        </div>
        {n > 1 && (
          <div className="hero-dots">
            <button type="button" className="hero-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the banners" : "Pause the banners"}>
              {paused ? (
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="currentColor" /></svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5h2v9H5zM9 3.5h2v9H9z" fill="currentColor" /></svg>
              )}
            </button>
            {slides.map((_, i) => (
              <button key={i} type="button" className="hero-dot" aria-current={i === cur ? "true" : undefined} aria-label={`Show banner ${i + 1}`} onClick={() => setCur(i)}>
                <span style={i === cur && !paused && !still ? { animationDuration: `${EVERY}ms` } : undefined} data-run={i === cur && !paused && !still && !hold ? "" : undefined} />
              </button>
            ))}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
