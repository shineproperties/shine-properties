import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { DEMO } from "@/lib/config";
import { demoEditsAllowed, readDemo, resetDemo, writeDemo, type DemoTable } from "@/lib/demo-db";

const TABLES = new Set<DemoTable>(["properties", "blog_posts", "reviews", "partners", "enquiries"]);
const TAG: Record<string, string> = { properties: "properties", blog_posts: "posts", reviews: "reviews", partners: "partners", settings: "settings" };
const deny = () => NextResponse.json({ error: "Demo editing works only on your own computer. Connect Supabase to manage the live website." }, { status: 403 });

function purge(tag?: string) {
  if (tag) revalidateTag(tag, { expire: 0 });
  revalidatePath("/", "layout");
}

export async function GET(req: Request) {
  if (!DEMO) return NextResponse.json({ error: "Not in demo mode" }, { status: 404 });
  if (!demoEditsAllowed(req)) return deny();
  const t = new URL(req.url).searchParams.get("table") || "";
  const db = await readDemo();
  if (t === "settings") return NextResponse.json(db.settings, { headers: { "Cache-Control": "no-store" } });
  if (!TABLES.has(t as DemoTable)) return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  return NextResponse.json(db[t as DemoTable], { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!DEMO) return NextResponse.json({ error: "Not in demo mode" }, { status: 404 });
  if (!demoEditsAllowed(req)) return deny();
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const db = await readDemo();

  if (body.op === "reset") { await resetDemo(); purge(); Object.values(TAG).forEach((t) => revalidateTag(t, { expire: 0 })); return NextResponse.json({ ok: true }); }
  if (body.op === "settings") { await writeDemo({ ...db, settings: body.data }); purge("settings"); return NextResponse.json({ ok: true }); }

  const t = body.table as DemoTable;
  if (!TABLES.has(t)) return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  const rows = db[t] as any[];

  if (body.op === "remove") {
    await writeDemo({ ...db, [t]: rows.filter((r) => r.id !== body.id) });
    purge(TAG[t]);
    return NextResponse.json({ ok: true });
  }
  if (body.op === "save") {
    const now = new Date().toISOString();
    const row = body.row || {};
    const isNew = !row.id || String(row.id).startsWith("new");
    if (t === "properties" || t === "blog_posts") {
      const clash = rows.find((r) => r.slug === row.slug && r.id !== row.id);
      if (clash) return NextResponse.json({ error: "Another item already uses this web address. Change the title or web address." }, { status: 409 });
    }
    const rec = { ...row, id: isNew ? `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` : row.id, created_at: row.created_at || now, updated_at: now };
    const next = isNew ? [rec, ...rows] : rows.map((r) => (r.id === rec.id ? rec : r));
    await writeDemo({ ...db, [t]: next });
    purge(TAG[t]);
    return NextResponse.json(rec);
  }
  return NextResponse.json({ error: "Unknown operation" }, { status: 400 });
}
