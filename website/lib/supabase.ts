import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, DEMO } from "./config";

let serverClient: SupabaseClient | null = null;

/** Read-only client for server components (public data, anon key, row-level security applies). */
export function publicDb(): SupabaseClient | null {
  if (DEMO) return null;
  if (!serverClient) {
    serverClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serverClient;
}

/** Client that acts as the signed-in admin (used in API routes to verify a token). */
export function dbAsUser(accessToken: string): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

/** Checks a bearer token belongs to a user listed in the `admins` table. */
export async function verifyAdmin(req: Request): Promise<boolean> {
  if (DEMO) return false;
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const db = dbAsUser(token);
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return false;
  const { data } = await db.rpc("is_admin");
  return data === true;
}
