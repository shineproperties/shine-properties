import { NextResponse } from "next/server";
import { publicDb } from "@/lib/supabase";
import { readDemo, writeDemo } from "@/lib/demo-db";

/**
 * Sliding-window rate limit: at most LIMIT enquiries per IP per WINDOW.
 * Each IP keeps a small array of timestamps; old entries are dropped on every hit,
 * and the whole map is pruned when it grows, so memory stays bounded.
 */
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function allowed(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (list.length >= LIMIT) { hits.set(ip, list); return false; }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > WINDOW) hits.delete(k);
  return true;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  // Honeypot: real people never fill the hidden "website" field.
  if (clean(body.website, 100)) return NextResponse.json({ ok: true });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (!allowed(ip)) return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 20).replace(/[^\d+]/g, "");
  if (name.length < 2 || phone.length < 10) return NextResponse.json({ ok: false, error: "Invalid" }, { status: 400 });

  const row = {
    name,
    phone,
    interest: clean(body.interest, 200) || null,
    message: clean(body.message, 1000) || null,
    source: clean(body.source, 40) || "website",
    property_slug: clean(body.property_slug, 120) || null,
  };
  const db = publicDb();
  if (!db) {
    // Demo mode: keep the lead so it appears in the admin's Enquiries page.
    const d = await readDemo();
    await writeDemo({ ...d, enquiries: [{ ...row, id: `e${Date.now().toString(36)}`, status: "new" as const, created_at: new Date().toISOString() }, ...d.enquiries].slice(0, 500) });
    return NextResponse.json({ ok: true, demo: true });
  }
  const { error } = await db.from("enquiries").insert(row);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true });
}
