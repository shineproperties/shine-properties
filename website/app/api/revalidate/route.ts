import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyAdmin } from "@/lib/supabase";

const TAGS = new Set(["properties", "posts", "settings", "reviews", "partners"]);

/** Called by the admin panel after every save, so changes show on the live site within seconds. */
export async function POST(req: Request) {
  if (!(await verifyAdmin(req))) return NextResponse.json({ ok: false }, { status: 401 });
  const { tags } = (await req.json().catch(() => ({}))) as { tags?: string[] };
  const list = (tags || []).filter((t) => TAGS.has(t));
  list.forEach((t) => revalidateTag(t, { expire: 0 }));
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidated: list });
}
