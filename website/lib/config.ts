export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://shineproperties.in").replace(/\/$/, "");
export const SITE_NAME = "Shine Properties";
export const LEGAL_NAME = "Shine Property Mgt. Services Pvt. Ltd.";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Demo mode: no database configured. The site shows sample data and the admin saves to the browser only. */
export const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const IMAGEKIT_ENDPOINT = (process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "").replace(/\/$/, "");
export const IMAGEKIT_PUBLIC_KEY = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "";

export const PER_PAGE = 12;

export const CATEGORY_META = {
  new: { label: "New project", plural: "New projects", path: "/new-projects", short: "New" },
  resale: { label: "Resale", plural: "Resale flats", path: "/resale", short: "Resale" },
  rent: { label: "For rent", plural: "Flats for rent", path: "/rent", short: "Rent" },
} as const;
