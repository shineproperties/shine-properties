import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { DEMO } from "@/lib/config";
import { demoEditsAllowed, UPLOAD_DIR } from "@/lib/demo-db";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif", "image/gif": "gif", "image/svg+xml": "svg" };

export async function POST(req: Request) {
  if (!DEMO || !demoEditsAllowed(req)) return NextResponse.json({ error: "Uploads in demo mode work only on your own computer." }, { status: 403 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Only image files can be uploaded." }, { status: 415 });
  if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "Image is larger than 15 MB." }, { status: 413 });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/demo/file/${name}` });
}
