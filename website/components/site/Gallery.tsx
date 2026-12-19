"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/types";
import { imgUrl, srcSet } from "@/lib/img";
import { I } from "../icons";

export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [idx, setIdx] = useState<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setIdx((i) => (i == null ? i : (i + d + n) % n)), [n]);
  const touchX = useRef<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (idx == null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", k);
    // Preload neighbours so switching is instant.
    [idx + 1, idx - 1].forEach((j) => { const im = images[(j + n) % n]; if (im) new Image().src = imgUrl(im.url, 2400, 90); });
    thumbs.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", k); };
  }, [idx, go, images, n]);

  const open = (i: number, el: HTMLElement) => { opener.current = el; setIdx(i); };
  const close = () => { setIdx(null); opener.current?.focus(); };

  const shown = images.slice(0, 3);
  const cls = n === 1 ? "gallery n1" : n === 2 ? "gallery n2" : "gallery";
  return (
    <div className="gallery-wrap">
      <div className={cls}>
        {shown.map((im, i) => (
          <button key={im.url + i} type="button" className="g-tile" onClick={(e) => open(i, e.currentTarget)} aria-label={`Open photo ${i + 1} of ${n} full screen`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgUrl(im.url, i === 0 ? 1280 : 720)}
              srcSet={i === 0 ? srcSet(im.url, [640, 960, 1280, 1600, 2000, 2560]) : srcSet(im.url, [400, 600, 800, 1080, 1280])}
              sizes={i === 0 ? "(max-width: 700px) 100vw, 66vw" : "33vw"}
              alt={im.alt || `${title}, photo ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              decoding="async"
              width={1280}
              height={960}
            />
            {i === 2 && n > 3 && <span className="g-more">+{n - 3} photos</span>}
          </button>
        ))}
      </div>
      {n > 1 && <button type="button" className="g-all" onClick={(e) => open(0, e.currentTarget)}><I n="grid" /> View all {n} photos</button>}

      {idx != null && (
        <div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="lb-top">
            <p>{title} <span className="num" style={{ opacity: .7 }}>· {idx + 1} of {n}</span></p>
            <button className="lb-x" onClick={close} aria-label="Close photos" autoFocus><I n="close" /></button>
          </div>
          <div className="lb-stage">
            {/* The frame never changes size; each photo is scaled to fit inside it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={idx} src={imgUrl(images[idx].url, 2400, 90)} alt={images[idx].alt || `${title}, photo ${idx + 1}`} decoding="async" />
            {n > 1 && <>
              <button className="lb-nav prev" onClick={() => go(-1)} aria-label="Previous photo"><I n="left" /></button>
              <button className="lb-nav next" onClick={() => go(1)} aria-label="Next photo"><I n="right" /></button>
            </>}
          </div>
          <div className="lb-thumbs" ref={thumbs}>
            {images.map((im, i) => (
              <button key={im.url + i} aria-current={i === idx} onClick={() => setIdx(i)} aria-label={`Show photo ${i + 1}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl(im.url, 200)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
