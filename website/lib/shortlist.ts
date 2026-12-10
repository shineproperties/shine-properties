"use client";
/** Shortlist kept in the visitor's browser. A Set gives O(1) membership checks. */
const KEY = "shine-shortlist";
let cache: Set<string> | null = null;
let listening = false;

function load(): Set<string> {
  if (!listening && typeof window !== "undefined") {
    listening = true;
    // Saved or removed in another tab: drop the copy here and tell the page.
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      cache = null;
      window.dispatchEvent(new CustomEvent("shortlist-change"));
    });
  }
  if (cache) return cache;
  try {
    cache = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    cache = new Set();
  }
  return cache;
}

export const shortlist = {
  has: (slug: string) => load().has(slug),
  all: () => [...load()],
  toggle(slug: string): boolean {
    const s = load();
    if (s.has(slug)) s.delete(slug);
    else s.add(slug);
    try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent("shortlist-change"));
    return s.has(slug);
  },
};

const ICON_OK = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_BAD = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>';

/** Small notification in the corner (bottom on phones, above the Call/WhatsApp bar). */
export function toast(msg: string, kind: "ok" | "bad" = "ok", action?: { href: string; label: string }) {
  let host = document.getElementById("toast-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "toast-host";
    host.className = "toast-host";
    host.setAttribute("role", "status");
    host.setAttribute("aria-live", "polite");
    document.body.appendChild(host);
  }
  // Keep at most 3 on screen.
  while (host.children.length >= 3) host.firstElementChild?.remove();
  const el = document.createElement("div");
  el.className = `toast${kind === "bad" ? " bad" : ""}`;
  el.innerHTML = kind === "bad" ? ICON_BAD : ICON_OK;
  const span = document.createElement("span");
  span.textContent = msg;
  el.appendChild(span);
  if (action) {
    const a = document.createElement("a");
    a.href = action.href;
    a.className = "toast-action";
    a.textContent = action.label;
    el.appendChild(a);
  }
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .25s";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 260);
  }, kind === "bad" ? 5000 : action ? 4500 : 2800);
}
