import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_SETTINGS, DEMO_PARTNERS, DEMO_POSTS, DEMO_PROPERTIES, DEMO_REVIEWS } from "./demo-data";
import type { Enquiry, Partner, Post, Property, Review, Settings } from "./types";

/**
 * DEMO MODE storage: a JSON file next to the project (.demo-db.json) so the admin panel
 * works end-to-end on your computer before Supabase is connected. Ignored by git.
 */
export interface DemoDB {
  properties: Property[];
  blog_posts: Post[];
  reviews: Review[];
  partners: Partner[];
  enquiries: Enquiry[];
  settings: Settings;
}
export type DemoTable = Exclude<keyof DemoDB, "settings">;

const FILE = path.join(process.cwd(), ".demo-db.json");
export const UPLOAD_DIR = path.join(process.cwd(), ".demo-uploads");
// Cache keyed by the file's modified time: API routes and pages can run as separate bundles,
// so each re-reads the file only when another one has changed it.
let mem: { db: DemoDB; mtime: number } | null = null;

const seed = (): DemoDB => ({
  properties: structuredClone(DEMO_PROPERTIES),
  blog_posts: structuredClone(DEMO_POSTS),
  reviews: structuredClone(DEMO_REVIEWS),
  partners: structuredClone(DEMO_PARTNERS),
  enquiries: [],
  settings: structuredClone(DEFAULT_SETTINGS),
});

export async function readDemo(): Promise<DemoDB> {
  let mtime = 0;
  try { mtime = (await fs.stat(FILE)).mtimeMs; } catch { /* no file yet: sample data */ }
  if (mem && mem.mtime === mtime) return mem.db;
  let db: DemoDB;
  try {
    db = mtime ? ({ ...seed(), ...JSON.parse(await fs.readFile(FILE, "utf8")) } as DemoDB) : seed();
  } catch {
    db = seed();
  }
  mem = { db, mtime };
  return db;
}

let queue: Promise<void> = Promise.resolve();
export async function writeDemo(db: DemoDB) {
  mem = null;
  // Serialise writes so two quick saves can't corrupt the file.
  queue = queue.then(async () => {
    const tmp = `${FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db));
    await fs.rename(tmp, FILE);
  }).catch(() => {});
  await queue;
}

export async function resetDemo() {
  mem = null;
  await fs.rm(FILE, { force: true });
}

/** Demo edits are allowed only from this computer or your home network — never on a public host. */
export function demoEditsAllowed(req: Request): boolean {
  if (process.env.DEMO_EDITS === "on") return true;
  // Never on a deployed site: the Host header can be faked, so production builds refuse outright.
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) return false;
  const host = (req.headers.get("host") || "").replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  return /^(localhost|127\.0\.0\.1|::1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(host);
}
