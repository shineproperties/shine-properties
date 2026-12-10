"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { I } from "../icons";

type Counts = { new: number; resale: number; rent: number; all: number };

const PROPERTY_LINKS = [
  { href: "/new-projects", label: "New projects", hint: "Launches and under-construction", key: "new", icon: "building" },
  { href: "/resale", label: "Resale flats", hint: "Ready homes you can move into", key: "resale", icon: "key" },
  { href: "/rent", label: "Flats for rent", hint: "Monthly rentals in Mira Road", key: "rent", icon: "home" },
  { href: "/properties", label: "All properties", hint: "Every listing in one place", key: "all", icon: "grid" },
] as const;
const PROPERTY_PATHS = ["/new-projects", "/resale", "/rent", "/properties", "/property/"];

export function NavMenu({ counts }: { counts: Counts }) {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  // After a click closes the menu, ignore hover until the mouse leaves (otherwise hover keeps it open).
  const [hoverOff, setHoverOff] = useState(false);
  const path = usePathname();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(false); setDrop(false); }, [path]);

  useEffect(() => {
    if (!open) return;
    // Position the mobile menu right under the header (the banner above it can change height).
    const h = document.getElementById("site-header");
    if (h && navRef.current) navRef.current.style.setProperty("--nav-top", `${Math.max(0, h.getBoundingClientRect().bottom)}px`);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", esc); };
  }, [open]);

  useEffect(() => {
    if (!drop) return;
    const close = (e: MouseEvent) => { if (!(e.target as Element).closest(".nav-drop")) setDrop(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrop(false);
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, [drop]);

  // Close the menu after any link tap, including a link to the page you're already on.
  const closeOnLink = (e: React.MouseEvent) => {
    if ((e.target as Element).closest("a")) { setOpen(false); setDrop(false); }
  };

  const is = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  const inProps = PROPERTY_PATHS.some((p) => path.startsWith(p));
  const link = (href: string, label: string) => (
    <Link className="nav-link" href={href} aria-current={is(href) ? "page" : undefined}>{label}</Link>
  );

  return (
    <>
      <nav id="main-nav" ref={navRef} className={`main-nav${open ? " open" : ""}`} aria-label="Main" onClick={closeOnLink}>
        {link("/", "Home")}
        <div className="nav-drop" data-open={drop} data-hover={hoverOff ? "off" : undefined} onMouseLeave={() => setHoverOff(false)}>
          <button
            type="button"
            className="nav-drop-btn"
            aria-expanded={drop}
            aria-controls="nav-props"
            data-active={inProps}
            onClick={(e) => {
              const wrap = e.currentTarget.parentElement!;
              const shown = drop || (!hoverOff && wrap.matches(":hover") && matchMedia("(hover: hover) and (pointer: fine)").matches);
              setDrop(!shown);
              setHoverOff(shown);
            }}
          >
            Properties <I n="down" />
          </button>
          <div className="nav-drop-menu" id="nav-props">
            {PROPERTY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={l.key === "all" ? "drop-all" : undefined} aria-current={is(l.href) ? "page" : undefined}>
                <span className="drop-ico" aria-hidden="true"><I n={l.icon} /></span>
                <span className="drop-text">
                  <strong>{l.label}</strong>
                  <small>{l.hint}</small>
                </span>
                <span className="drop-count num">{counts[l.key]}</span>
              </Link>
            ))}
          </div>
        </div>
        {link("/services", "Services")}
        {link("/blog", "Guides")}
        {link("/about", "About")}
        {link("/contact", "Contact")}
        <Link href="/new-projects" className="btn nav-new" aria-current={is("/new-projects") ? "page" : undefined}>
          <span className="dot" aria-hidden="true" /> New Properties
        </Link>
      </nav>
      <button type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => { setOpen((o) => !o); setDrop(false); }}>
        <span className="bars" aria-hidden="true" />
      </button>
    </>
  );
}
