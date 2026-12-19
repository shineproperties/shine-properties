import { imgUrl, srcSet } from "@/lib/img";

/**
 * Responsive image: the browser picks the smallest file that looks sharp
 * (srcset + sizes), the CDN compresses it (AVIF/WebP), and off-screen images
 * load lazily. Only the hero / first image sets priority.
 */
export function Pic({
  src,
  alt,
  sizes = "(max-width: 540px) 100vw, (max-width: 860px) 50vw, (max-width: 1180px) 33vw, 25vw",
  widths = [320, 480, 640, 800, 1080, 1280, 1600],
  priority = false,
  quality,
  width = 800,
  height = 600,
  className,
}: {
  src: string;
  alt: string;
  sizes?: string;
  widths?: number[];
  priority?: boolean;
  quality?: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgUrl(src, widths[Math.min(2, widths.length - 1)], quality)}
      srcSet={srcSet(src, widths, quality)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      className={className}
    />
  );
}

export function Placeholder({ title, label = "Photos coming soon" }: { title?: string; label?: string }) {
  return (
    <div className="ph" role="img" aria-label={title ? `${title}: ${label}` : label}>
      <div className="ph-inner">
        {/* A simple floor-plan sketch instead of a stock icon */}
        <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <rect x="6" y="10" width="52" height="44" />
          <path d="M6 32h20M26 10v14M26 32v22M40 10v18M40 36v18M40 28h18" />
          <path d="M26 24a8 8 0 0 1 8 8" strokeDasharray="2 2" />
        </svg>
        <span>{label}</span>
      </div>
    </div>
  );
}
