import { NextResponse } from "next/server";
import { createHmac, randomUUID } from "crypto";
import { verifyAdmin } from "@/lib/supabase";
import { IMAGEKIT_ENDPOINT, IMAGEKIT_PUBLIC_KEY } from "@/lib/config";

/**
 * Signs a one-time upload for ImageKit. The private key never leaves the server,
 * and only signed-in admins can get a signature.
 */
export async function GET(req: Request) {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key || !IMAGEKIT_PUBLIC_KEY) return NextResponse.json({ error: "ImageKit is not configured" }, { status: 500 });
  if (!(await verifyAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60;
  const signature = createHmac("sha1", key).update(token + expire).digest("hex");
  return NextResponse.json(
    { token, expire, signature, publicKey: IMAGEKIT_PUBLIC_KEY, urlEndpoint: IMAGEKIT_ENDPOINT },
    { headers: { "Cache-Control": "no-store" } }
  );
}
