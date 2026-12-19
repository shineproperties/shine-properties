"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEMO, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/config";
import { DEFAULT_SETTINGS } from "@/lib/demo-data";
import type { Settings } from "@/lib/types";

export type Table = "properties" | "blog_posts" | "reviews" | "partners" | "enquiries";
const TAG: Record<Table | "settings", string> = {
  properties: "properties", blog_posts: "posts", reviews: "reviews", partners: "partners", enquiries: "", settings: "settings",
};
const ORDER: Record<Table, [string, boolean]> = {
  properties: ["updated_at", false], blog_posts: ["updated_at", false], reviews: ["sort_order", true],
  partners: ["sort_order", true], enquiries: ["created_at", false],
};

export interface Store {
  demo: boolean;
  session(): Promise<{ email: string } | null>;
  signIn(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
  list<T = any>(t: Table): Promise<T[]>;
  get<T = any>(t: Table, id: string): Promise<T | null>;
  save<T = any>(t: Table, row: any): Promise<T>;
  remove(t: Table, id: string): Promise<void>;
  settings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  upload(file: File, folder: string): Promise<string>;
  /** Last loaded rows, for instant display while fresh data loads. */
  peek?(t: Table): any[] | undefined;
  peekSettings?(): Settings | null;
}

/**
 * Shrinks photos in the browser before upload: max 2400px wide, WebP at 88%.
 * Sharp on any screen (the site serves a smaller copy to each device), and a 6 MB phone photo becomes ~500–900 KB.
 * Photos already smaller than that are uploaded as they are, never enlarged or compressed again.
 */
export async function compress(file: File, maxW = 2400, quality = 0.88): Promise<Blob> {
  if (!/^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxW / bmp.width);
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", quality));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Long side of a photo in pixels, or 0 if the browser can't read it. Used to warn about photos too small to look sharp. */
export async function photoSize(file: File): Promise<number> {
  try { const b = await createImageBitmap(file); const n = Math.max(b.width, b.height); b.close(); return n; } catch { return 0; }
}
export const SHARP_MIN = 1200;

/* ---------------- Supabase (live) ---------------- */
function supabaseStore(): Store {
  const db: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, storageKey: "shine-admin" } });
  const token = async () => (await db.auth.getSession()).data.session?.access_token || "";

  async function purge(tag: string) {
    if (!tag) return;
    try {
      await fetch("/api/revalidate", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${await token()}` },
        body: JSON.stringify({ tags: [tag] }),
      });
    } catch { /* the hourly refresh will catch up */ }
  }
  const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

  return {
    demo: false,
    async session() {
      const { data } = await db.auth.getSession();
      if (!data.session) return null;
      const { data: ok } = await db.rpc("is_admin");
      if (ok !== true) { await db.auth.signOut(); return null; }
      return { email: data.session.user.email || "" };
    },
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) return error.message === "Invalid login credentials" ? "Wrong email or password." : error.message;
      const { data: ok } = await db.rpc("is_admin");
      if (ok !== true) { await db.auth.signOut(); return "This account is not an admin. Add it to the admins table (see SETUP guide)."; }
      return null;
    },
    async signOut() { await db.auth.signOut(); },
    async list(t) {
      const [col, asc] = ORDER[t];
      const { data, error } = await db.from(t).select("*").order(col, { ascending: asc }).limit(1000);
      fail(error);
      return (data as any[]) || [];
    },
    async get(t, id) {
      const { data, error } = await db.from(t).select("*").eq("id", id).maybeSingle();
      fail(error);
      return data as any;
    },
    async save(t, row) {
      const { id, created_at, updated_at, ...rest } = row;
      const q = id && !String(id).startsWith("new")
        ? db.from(t).update(rest).eq("id", id).select().single()
        : db.from(t).insert(rest).select().single();
      const { data, error } = await q;
      fail(error);
      await purge(TAG[t]);
      return data as any;
    },
    async remove(t, id) {
      const { error } = await db.from(t).delete().eq("id", id);
      fail(error);
      await purge(TAG[t]);
    },
    async settings() {
      const { data } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
      const s = (data?.data || {}) as Partial<Settings>;
      const out = { ...DEFAULT_SETTINGS } as any;
      for (const k of Object.keys(DEFAULT_SETTINGS)) if ((s as any)[k] != null) out[k] = Array.isArray(out[k]) || typeof out[k] !== "object" ? (s as any)[k] : { ...out[k], ...(s as any)[k] };
      return out;
    },
    async saveSettings(s) {
      const { error } = await db.from("site_settings").upsert({ id: 1, data: s, updated_at: new Date().toISOString() });
      fail(error);
      await purge("settings");
    },
    async upload(file, folder) {
      const res = await fetch("/api/imagekit-auth", { headers: { authorization: `Bearer ${await token()}` } });
      const auth = await res.json();
      if (!res.ok) throw new Error(auth.error || "Upload not allowed");
      const blob = await compress(file);
      const fd = new FormData();
      const base = file.name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-]+/gi, "-").toLowerCase().slice(0, 50) || "photo";
      fd.append("file", blob, blob.type === "image/webp" ? `${base}.webp` : file.name);
      fd.append("fileName", blob.type === "image/webp" ? `${base}.webp` : file.name);
      fd.append("folder", `/shine/${folder}`);
      fd.append("useUniqueFileName", "true");
      fd.append("publicKey", auth.publicKey);
      fd.append("signature", auth.signature);
      fd.append("expire", String(auth.expire));
      fd.append("token", auth.token);
      const up = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body: fd });
      const out = await up.json();
      if (!up.ok) throw new Error(out.message || "Upload failed");
      return out.url as string;
    },
  };
}

/* ---------------- Demo (saved on this computer via /api/demo) ---------------- */
function demoStore(): Store {
  async function call<T>(init?: RequestInit, qs = ""): Promise<T> {
    const res = await fetch(`/api/demo${qs}`, { cache: "no-store", ...init, headers: { "content-type": "application/json", ...(init?.headers || {}) } });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || "Something went wrong. Try again.");
    return out as T;
  }
  const post = <T,>(body: unknown) => call<T>({ method: "POST", body: JSON.stringify(body) });
  return {
    demo: true,
    async session() { return sessionStorage.getItem("shine-demo-admin") ? { email: "demo@shineproperties.in" } : null; },
    async signIn() {
      try { await call(undefined, "?table=settings"); } catch (e: any) { return e.message; }
      sessionStorage.setItem("shine-demo-admin", "1");
      return null;
    },
    async signOut() { sessionStorage.removeItem("shine-demo-admin"); },
    async list(t) {
      const [col, asc] = ORDER[t];
      const rows = await call<any[]>(undefined, `?table=${t}`);
      return rows.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (asc ? 1 : -1));
    },
    async get(t, id) { return (await this.list(t)).find((r: any) => r.id === id) || null; },
    async save(t, row) { return post({ op: "save", table: t, row }); },
    async remove(t, id) { await post({ op: "remove", table: t, id }); },
    async settings() { return { ...DEFAULT_SETTINGS, ...(await call<Settings>(undefined, "?table=settings")) }; },
    async saveSettings(s) { await post({ op: "settings", data: s }); },
    async upload(file) {
      const blob = await compress(file);
      const fd = new FormData();
      fd.append("file", blob, file.name);
      const res = await fetch("/api/demo/upload", { method: "POST", body: fd });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "Upload failed");
      return out.url as string;
    },
  };
}

/* ---------------- Cache: instant page switches inside the admin ---------------- */
function cached(inner: Store): Store {
  const lists = new Map<Table, any[]>();
  let settings: Settings | null = null;
  const drop = (t: Table) => lists.delete(t);
  return {
    ...inner,
    async list(t) {
      const rows = await inner.list(t);
      lists.set(t, rows);
      return rows;
    },
    async get(t, id) {
      const hit = lists.get(t)?.find((r) => r.id === id);
      return hit ? structuredClone(hit) : inner.get(t, id);
    },
    async save(t, row) { const r = await inner.save(t, row); drop(t); return r; },
    async remove(t, id) { await inner.remove(t, id); drop(t); },
    async settings() { settings = await inner.settings(); return structuredClone(settings); },
    async saveSettings(s) { await inner.saveSettings(s); settings = s; },
    peek: (t: Table) => lists.get(t),
    peekSettings: () => (settings ? structuredClone(settings) : null),
  } as Store;
}

let instance: Store | null = null;
export function store(): Store {
  if (!instance) instance = cached(DEMO ? demoStore() : supabaseStore());
  return instance;
}
export async function resetDemo() {
  await fetch("/api/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "reset" }) });
}
