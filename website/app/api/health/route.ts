import { NextResponse } from "next/server";
import { publicDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Light database ping. A free uptime monitor hitting this keeps the free Supabase project from pausing. */
export async function GET() {
  const db = publicDb();
  if (!db) return NextResponse.json({ ok: true, demo: true });
  const { error } = await db.from("site_settings").select("id").limit(1);
  return NextResponse.json({ ok: !error }, { status: error ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
