import type { Metadata } from "next";
import { CATEGORY_META, LEGAL_NAME, SITE_NAME, SITE_URL } from "./config";
import { priceText } from "./format";
import type { Post, Property, Settings } from "./types";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const url = abs(opts.path);
  const images = [{ url: opts.image || abs("/og-default.jpg"), width: 1200, height: 630 }];
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: { title: opts.title, description: opts.description, url, siteName: SITE_NAME, type: opts.type || "website", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: images.map((i) => i.url) },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function agentSchema(s: Settings) {
  const hours = Object.entries(s.hours)
    .filter(([, h]) => h)
    .map(([d, h]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAY_NAMES[Number(d)],
      opens: `${String(h![0]).padStart(2, "0")}:00`,
      closes: `${String(h![1]).padStart(2, "0")}:00`,
    }));
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#agent`,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    logo: abs("/brand/logo-icon.png"),
    image: abs("/og-default.jpg"),
    telephone: s.contact.phone,
    email: s.contact.email,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "6, Green Meadows, St. Joseph Church, near Holy Cross Convent School, Sheetal Nagar",
      addressLocality: "Mira Road East",
      addressRegion: "Maharashtra",
      postalCode: "401107",
      addressCountry: "IN",
    },
    areaServed: s.localities.map((l) => ({ "@type": "Place", name: `${l}, Mira Road` })),
    openingHoursSpecification: hours,
    sameAs: s.socials.map((x) => x.url),
    ...(s.rating.value && s.rating.count
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: s.rating.value, reviewCount: s.rating.count } }
      : {}),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function propertySchema(p: Property) {
  const isRent = p.category === "rent";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.seo_description || p.description.slice(0, 300),
    url: abs(`/property/${p.slug}`),
    datePosted: p.created_at,
    image: p.images.map((i) => i.url),
    about: {
      "@type": p.category === "new" ? "ApartmentComplex" : "Apartment",
      name: p.title,
      address: { "@type": "PostalAddress", addressLocality: `${p.locality}, Mira Road`, addressRegion: "Maharashtra", addressCountry: "IN" },
      ...(p.bhk_min ? { numberOfRooms: p.bhk_min } : {}),
      ...(p.carpet_min ? { floorSize: { "@type": "QuantitativeValue", value: p.carpet_min, unitCode: "FTK" } } : {}),
    },
    ...(p.price
      ? {
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "INR",
            businessFunction: isRent ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
            availability: "https://schema.org/InStock",
            seller: { "@id": `${SITE_URL}/#agent` },
          },
        }
      : {}),
  };
}

export function listSchema(items: Property[], name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: abs(path),
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(`/property/${p.slug}`),
      name: `${p.title} — ${priceText(p)}`,
    })),
  };
}

export function postSchema(p: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.seo_description || p.excerpt,
    image: p.cover_url ? [p.cover_url] : [abs("/og-default.jpg")],
    datePublished: p.published_at || p.created_at,
    dateModified: p.updated_at,
    author: { "@type": "Organization", name: p.author || SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: abs("/brand/logo-icon.png") } },
    mainEntityOfPage: abs(`/blog/${p.slug}`),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export const categoryTitle = (c: keyof typeof CATEGORY_META) => CATEGORY_META[c].plural;
