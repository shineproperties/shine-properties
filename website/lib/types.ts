export type Category = "new" | "resale" | "rent";
export type Status = "draft" | "published" | "sold";

export interface Img {
  url: string;
  alt?: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  category: Category;
  status: Status;
  featured: boolean;
  sort_order: number;
  /** Rupees. For new projects this is the starting price; for rentals the monthly rent. */
  price: number | null;
  price_max: number | null;
  /** Overrides the price display, e.g. "Price on request". */
  price_label: string | null;
  deposit: number | null;
  bhk_min: number | null;
  bhk_max: number | null;
  /** Free text such as "1, 2 & 3 BHK". */
  configurations: string | null;
  carpet_min: number | null;
  carpet_max: number | null;
  locality: string;
  address: string | null;
  builder: string | null;
  possession: string | null;
  rera: string | null;
  furnishing: string | null;
  floor: string | null;
  age: string | null;
  parking: string | null;
  facing: string | null;
  description: string;
  highlights: string[];
  amenities: string[];
  images: Img[];
  map_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  /** Optional page sections. Every one is skipped on the website when empty. */
  details: PropertyDetails;
  created_at: string;
  updated_at: string;
}

/** A label + value pair, e.g. "Land area" / "3.5 acres". */
export interface Fact { label: string; value: string }

export interface PropertyDetails {
  /** Extra rows for the facts grid: land area, towers, floors, total homes… */
  facts?: Fact[];
  /** Price list: one row per home type. */
  units?: { type: string; size: string; price: string }[];
  floorPlans?: { title: string; image: string }[];
  /** Location advantages: place + distance or travel time. */
  nearby?: Fact[];
  /** Specifications, e.g. "Flooring" / "Vitrified tiles". */
  specs?: Fact[];
  /** Construction-linked payment plan, e.g. "On booking" / "10%". */
  paymentPlan?: Fact[];
  /** YouTube link. */
  video?: string;
  /** Brochure file (PDF) link. */
  brochure?: string;
  masterPlan?: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // markdown
  cover_url: string | null;
  tags: string[];
  author: string;
  status: "draft" | "published";
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
  source: string;
  review_date: string | null;
  published: boolean;
  sort_order: number;
}

export interface Partner {
  id: string;
  name: string;
  logo_url: string | null;
  sort_order: number;
  published: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  interest: string | null;
  message: string | null;
  source: string;
  property_slug: string | null;
  status: "new" | "contacted" | "closed";
  created_at: string;
}

export interface MarqueeItem {
  text: string;
  link?: string;
}

export interface Settings {
  /** Company logo. Empty = the built-in drawn mark. */
  brand: { logo: string; showName: boolean };
  marquee: { enabled: boolean; speed: number; items: MarqueeItem[] };
  popup: {
    enabled: boolean;
    title: string;
    subtitle: string;
    image: string;
    delaySeconds: number;
    frequency: "session" | "day" | "always";
    buttonText: string;
  };
  contact: {
    phone: string;
    phoneDisplay: string;
    whatsapp: string;
    email: string;
    address: string;
    mapsEmbed: string;
    directions: string;
    reviewsUrl: string;
    writeReviewUrl: string;
    /** Online requirements form (Bhumi CRM). Shown on the contact page. Empty = the WhatsApp form. */
    requirementsForm: string;
  };
  rating: { value: string; count: string };
  /** 0 = Sunday … 6 = Saturday. null = closed. [openHour, closeHour] in 24h IST. */
  hours: Record<string, [number, number] | null>;
  socials: { key: "ig" | "fb" | "yt" | "x" | "in"; name: string; url: string }[];
  rera: string;
  /** Slide 1 is title/subtitle/image. `slides` are slides 2 to 5; a slide without a photo is skipped. */
  hero: { eyebrow: string; title: string; subtitle: string; image: string; slides: HeroSlide[] };
  /** Founder profile on the About page. Hidden until a name and write-up are filled in. */
  about: { name: string; role: string; photo: string; bio: string };
  /** Google Analytics 4 ID (G-XXXX) and the Search Console HTML-tag code. Empty = off. */
  analytics: { gaId: string; searchConsole: string };
  stats: { value: string; label: string }[];
  localities: string[];
  /** Side banner on every new-project page. Only claims the business actually offers. */
  promo: { enabled: boolean; title: string; points: PromoPoint[]; /** Second panel: real numbers only. Empty = no second panel. */ stats: PromoPoint[] };
}

export interface HeroSlide {
  image: string;
  /** Empty = uses the slide 1 headline. */
  title: string;
  subtitle: string;
}

export interface PromoPoint {
  icon: "key" | "loan" | "doc" | "shield" | "rupee" | "building" | "users" | "home" | "star" | "clock";
  title: string;
  text: string;
}

export interface ListQuery {
  category?: Category;
  bhk?: number;
  locality?: string;
  min?: number;
  max?: number;
  /** Leave out rentals (used when a sale budget is set on the all-properties page). */
  saleOnly?: boolean;
  q?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
  page?: number;
  perPage?: number;
}

export interface ListResult {
  items: Property[];
  total: number;
  page: number;
  pages: number;
  perPage: number;
}
