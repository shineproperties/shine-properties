/**
 * SAMPLE DATA — used only in demo mode (no Supabase keys set) and to seed the
 * admin panel's demo. None of these are real listings, reviews or partners.
 */
import type { Partner, Post, Property, Review, Settings } from "./types";
import { unsplash } from "./img";

export const DEFAULT_SETTINGS: Settings = {
  brand: { logo: "/brand/shine-logo.webp", showName: true },
  marquee: {
    enabled: true,
    speed: 40,
    items: [
      { text: "New launches in Mira Road East — 1, 2 & 3 BHK from ₹75 L onwards", link: "/new-projects" },
      { text: "Free site visits every Sunday · Call 098330 10000" },
      { text: "Home loan help with leading banks — check your eligibility free", link: "/services#loans" },
      { text: "Office open Tuesday to Sunday, 10 AM – 8 PM" },
    ],
  },
  popup: {
    enabled: true,
    title: "Looking for a home in Mira Road?",
    subtitle: "Tell us what you need. We'll send matching new projects, offers and floor plans on WhatsApp — free.",
    image: unsplash("1545324418-cc1a3fa10c00"),
    delaySeconds: 6,
    frequency: "session",
    buttonText: "Get details on WhatsApp",
  },
  contact: {
    phone: "+919833010000",
    phoneDisplay: "098330 10000",
    whatsapp: "919833010000",
    email: "care@shineproperties.in",
    address: "6, Green Meadows, St. Joseph Church, near Holy Cross Convent School, Sheetal Nagar, Mira Road East, Maharashtra 401107",
    mapsEmbed: "https://www.google.com/maps?q=Shine+Properties+Sheetal+Nagar+Mira+Road+East+401107&output=embed",
    directions: "https://www.google.com/maps/dir/?api=1&destination=SHINE+PROPERTIES+Realestate+Agent+in+Miraroad,+Sheetal+Nagar,+Mira+Road+East,+Maharashtra+401107",
    reviewsUrl: "https://www.google.com/maps/search/?api=1&query=Shine+Properties+Sheetal+Nagar+Mira+Road+East",
    writeReviewUrl: "https://g.page/r/CeLIoi9z2oNkEAg/review",
    requirementsForm: "https://crm.shineproperties.in/f/wwwshinepropertiesin",
  },
  rating: { value: "4.8", count: "" },
  hours: { "0": [10, 20], "1": null, "2": [10, 20], "3": [10, 20], "4": [10, 20], "5": [10, 20], "6": [10, 20] },
  socials: [
    { key: "ig", name: "Instagram", url: "https://www.instagram.com/shine_properties_mumbai/" },
    { key: "fb", name: "Facebook", url: "https://www.facebook.com/shinepropertiesmumbai" },
    { key: "yt", name: "YouTube", url: "https://www.youtube.com/@ShineProperties" },
    { key: "x", name: "X (Twitter)", url: "https://x.com/shineproperty_" },
  ],
  rera: "",
  hero: {
    eyebrow: "Property advisors in Sheetal Nagar since day one",
    title: "New homes in Mira Road, chosen with care.",
    subtitle: "Handpicked new projects, verified resale flats and rentals — with the paperwork checked before you sign.",
    image: unsplash("1545324418-cc1a3fa10c00"),
    slides: [
      {
        image: unsplash("1582407947304-fd86f028f716"),
        title: "Compare Mira Road's new projects side by side.",
        subtitle: "Carpet area, all-inclusive price and possession date for every project we list.",
      },
      {
        image: unsplash("1460317442991-0ec209397118"),
        title: "Resale flats with the papers checked.",
        subtitle: "Ready homes across Mira Road East, with title and society documents verified before you pay a token.",
      },
      {
        image: unsplash("1493809842364-78817add7ffb"),
        title: "Flats for rent, agreement included.",
        subtitle: "Furnished and semi-furnished homes, with the rent agreement and police verification handled.",
      },
      {
        image: unsplash("1574362848149-11496d93a7c7"),
        title: "Home loans and registration from one office.",
        subtitle: "Help with the loan, the agreement and registration, from the first visit to the keys.",
      },
    ],
  },
  about: { name: "", role: "Founder, Shine Properties", photo: "", bio: "" },
  analytics: { gaId: "", searchConsole: "" },
  stats: [
    { value: "4.8★", label: "Google rating" },
    { value: "300+", label: "Homes listed in Mira Road" },
    { value: "6 days", label: "Open Tuesday to Sunday" },
    { value: "1 office", label: "Buy, rent, loans & interiors" },
  ],
  localities: [
    "Mira Road East", "Sheetal Nagar", "Shanti Nagar", "Poonam Sagar", "Hatkesh", "Kanakia",
    "Beverly Park", "Pleasant Park", "Naya Nagar", "Silver Park", "Kashimira",
  ],
  promo: {
    enabled: true,
    title: "Buy homes *directly* with builders",
    points: [
      { icon: "rupee", title: "No", text: "Brokerage" },
      { icon: "shield", title: "Bottom", text: "Rate guarantee" },
      { icon: "key", title: "Free", text: "Site visits" },
    ],
    stats: [
      { icon: "building", title: "15+ years", text: "In real estate" },
      { icon: "star", title: "4.8", text: "Google rating" },
      { icon: "clock", title: "6 days", text: "Open every week" },
      { icon: "home", title: "Mira Road", text: "Local experts" },
    ],
  },
};

const IMGS = {
  tower: "1545324418-cc1a3fa10c00",
  tower2: "1486406146926-c627a92ad1ab",
  block: "1460317442991-0ec209397118",
  living1: "1600585154340-be6161a56a0c",
  living2: "1493809842364-78817add7ffb",
  living3: "1502672260266-1c1ef2d93688",
  living4: "1560448204-e02f11c3d0e2",
  living5: "1554995207-c18c203602cb",
  living6: "1586023492125-27b2c045efd7",
  living7: "1507089947368-19c1da9775ae",
  kitchen: "1556909114-f6e7ad7d3136",
  bed1: "1505691938895-1758d7feb511",
  bed2: "1540518614846-7eded433c457",
  room: "1522708323590-d24dbb6b0267",
  dining: "1484154218962-a197022b5858",
};
const pics = (...ids: (keyof typeof IMGS)[]) => ids.map((k, i) => ({ url: unsplash(IMGS[k]), alt: `Sample photo ${i + 1}` }));

const NEW_AMENITIES = ["Podium garden", "Swimming pool", "Gymnasium", "Clubhouse", "Children's play area", "24×7 security", "Power backup", "Multi-level parking"];

type Seed = Partial<Property> & Pick<Property, "title" | "category" | "locality">;

const seeds: Seed[] = [
  // ---- 16 new projects ----
  { title: "Aurum Heights", category: "new", locality: "Mira Road East", price: 7500000, price_max: 14500000, bhk_min: 1, bhk_max: 3, configurations: "1, 2 & 3 BHK", carpet_min: 410, carpet_max: 980, possession: "Dec 2027", featured: true, images: pics("tower", "living1", "kitchen", "bed1") },
  { title: "Verdant Towers", category: "new", locality: "Kanakia", price: 9800000, price_max: 16000000, bhk_min: 2, bhk_max: 3, configurations: "2 & 3 BHK", carpet_min: 640, carpet_max: 1020, possession: "Jun 2028", featured: true, images: pics("tower2", "living2", "bed2") },
  { title: "Solace Residency", category: "new", locality: "Sheetal Nagar", price: 6900000, price_max: 9900000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 400, carpet_max: 660, possession: "Ready to move", featured: true, images: pics("block", "living3", "dining") },
  { title: "Meridian Park", category: "new", locality: "Beverly Park", price: 12500000, price_max: 21000000, bhk_min: 2, bhk_max: 4, configurations: "2, 3 & 4 BHK", carpet_min: 720, carpet_max: 1450, possession: "Mar 2028", featured: true, images: pics("living4", "living7", "bed1") },
  { title: "Ivory Crest", category: "new", locality: "Hatkesh", price: 8200000, price_max: 11800000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 430, carpet_max: 690, possession: "Sep 2027", images: pics("living5", "kitchen", "bed2") },
  { title: "Lumina Gardens", category: "new", locality: "Poonam Sagar", price: 10500000, price_max: 15500000, bhk_min: 2, bhk_max: 3, configurations: "2 & 3 BHK", carpet_min: 650, carpet_max: 990, possession: "Dec 2028", images: pics("living6", "dining", "bed1") },
  { title: "Cedar Court", category: "new", locality: "Naya Nagar", price: 6500000, price_max: 8900000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 390, carpet_max: 620, possession: "Ready to move", images: pics("living1", "room") },
  { title: "Horizon One", category: "new", locality: "Kashimira", price: 13500000, price_max: 24000000, bhk_min: 3, bhk_max: 4, configurations: "3 & 4 BHK", carpet_min: 1050, carpet_max: 1600, possession: "2029", images: pics("tower", "living7", "living4") },
  { title: "Opal Enclave", category: "new", locality: "Pleasant Park", price: 7900000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 420, carpet_max: 640, possession: "Jun 2027", images: [] },
  { title: "Regal Vista", category: "new", locality: "Silver Park", price: 9200000, bhk_min: 2, bhk_max: 2, configurations: "2 BHK", carpet_min: 620, carpet_max: 700, possession: "Dec 2027", images: [] },
  { title: "Amara Skyline", category: "new", locality: "Mira Road East", price: 11000000, bhk_min: 2, bhk_max: 3, configurations: "2 & 3 BHK", carpet_min: 680, carpet_max: 1010, possession: "Mar 2029", images: [] },
  { title: "Sapphire Greens", category: "new", locality: "Shanti Nagar", price: null, price_label: "Price on request", bhk_min: 1, bhk_max: 3, configurations: "1, 2 & 3 BHK", carpet_min: 410, carpet_max: 960, possession: "2028", images: [] },
  { title: "Banyan Residences", category: "new", locality: "Kanakia", price: 8800000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 440, carpet_max: 650, possession: "Sep 2028", images: [] },
  { title: "Celeste Towers", category: "new", locality: "Beverly Park", price: 15500000, bhk_min: 3, bhk_max: 3, configurations: "3 BHK", carpet_min: 1100, carpet_max: 1180, possession: "Jun 2028", images: [] },
  { title: "Orchid Bay", category: "new", locality: "Poonam Sagar", price: 7200000, bhk_min: 1, bhk_max: 2, configurations: "1 & 2 BHK", carpet_min: 400, carpet_max: 630, possession: "Ready to move", images: [] },
  { title: "Westwind Heights", category: "new", locality: "Hatkesh", price: 9600000, bhk_min: 2, bhk_max: 3, configurations: "2 & 3 BHK", carpet_min: 640, carpet_max: 980, possession: "Dec 2028", images: [] },
  // ---- 5 resale ----
  { title: "2 BHK with open balcony", category: "resale", locality: "Sheetal Nagar", price: 9800000, bhk_min: 2, bhk_max: 2, carpet_min: 650, floor: "7th of 14", furnishing: "Semi-furnished", age: "8 years", parking: "1 covered", facing: "East", featured: true, images: pics("living3", "dining", "bed1") },
  { title: "3 BHK corner flat", category: "resale", locality: "Poonam Sagar", price: 16500000, bhk_min: 3, bhk_max: 3, carpet_min: 980, floor: "11th of 18", furnishing: "Unfurnished", age: "6 years", parking: "2 covered", facing: "West", images: pics("living4", "living2") },
  { title: "1 BHK near Kanakia Road", category: "resale", locality: "Kanakia", price: 6200000, bhk_min: 1, bhk_max: 1, carpet_min: 400, floor: "4th of 9", furnishing: "Semi-furnished", age: "12 years", parking: "Open", facing: "South", images: [] },
  { title: "2 BHK in a quiet lane", category: "resale", locality: "Pleasant Park", price: 10500000, bhk_min: 2, bhk_max: 2, carpet_min: 670, floor: "2nd of 7", furnishing: "Semi-furnished", age: "14 years", parking: "1 open", facing: "East", images: [] },
  { title: "1 RK starter home", category: "resale", locality: "Naya Nagar", price: 3900000, bhk_min: 1, bhk_max: 1, configurations: "1 RK", carpet_min: 290, floor: "3rd of 7", furnishing: "Unfurnished", age: "15 years", parking: "None", facing: "North", images: [] },
  // ---- 3 rentals ----
  { title: "Furnished 2 BHK for rent", category: "rent", locality: "Hatkesh", price: 26000, deposit: 100000, bhk_min: 2, bhk_max: 2, carpet_min: 620, floor: "5th of 12", furnishing: "Furnished", age: "10 years", parking: "1 covered", facing: "East", featured: true, images: pics("living5", "kitchen", "bed2") },
  { title: "1 BHK near Shanti Nagar market", category: "rent", locality: "Shanti Nagar", price: 18000, deposit: 60000, bhk_min: 1, bhk_max: 1, carpet_min: 410, floor: "3rd of 7", furnishing: "Furnished", age: "15 years", parking: "Open", facing: "North", images: [] },
  { title: "3 BHK with pool access", category: "rent", locality: "Beverly Park", price: 42000, deposit: 200000, bhk_min: 3, bhk_max: 3, carpet_min: 1050, floor: "9th of 16", furnishing: "Furnished", age: "7 years", parking: "1 covered", facing: "North-East", images: [] },
];

function describe(s: Seed): string {
  if (s.category === "new")
    return `${s.title} is a sample new project listing in ${s.locality}, Mira Road. Replace this text from the admin panel with the real project details: the developer, tower count, floor plans, payment plan and MahaRERA number.\n\nWe compare every project on carpet area, all-inclusive price and possession date, and arrange site visits on a day that suits you.`;
  if (s.category === "rent")
    return `A sample rental listing in ${s.locality}. Replace this text with the real flat details from the admin panel. Our office handles the leave and licence agreement and police verification for every rental.`;
  return `A sample resale listing in ${s.locality}. Replace this text with the real flat details from the admin panel. Title, society NOC and share certificate are checked before you pay a token.`;
}

const base = Date.UTC(2026, 10, 1);
export const DEMO_PROPERTIES: Property[] = seeds.map((s, i) => {
  const slug = `${s.title}-${s.locality}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const ts = new Date(base + i * 86400000 * 1.5).toISOString();
  return {
    id: `demo-${i + 1}`,
    slug,
    status: "published",
    featured: false,
    sort_order: i,
    price: null,
    price_max: null,
    price_label: null,
    deposit: null,
    bhk_min: null,
    bhk_max: null,
    configurations: null,
    carpet_min: null,
    carpet_max: null,
    address: null,
    builder: s.category === "new" ? "Developer name" : null,
    possession: null,
    rera: s.category === "new" ? "P5170000XXXX" : null,
    furnishing: null,
    floor: null,
    age: s.category === "new" ? "New construction" : null,
    parking: s.category === "new" ? "Multi-level parking" : null,
    facing: null,
    description: describe(s),
    highlights:
      s.category === "new"
        ? ["MahaRERA registered", "Close to Mira Road station", "Flexible payment plan", "Vastu-friendly layouts"]
        : s.category === "rent"
          ? ["Family preferred", "Agreement & police verification handled", "Close to schools and market"]
          : ["Clear title", "Society NOC available", "Home-loan eligible"],
    amenities: s.category === "new" ? NEW_AMENITIES : ["Lift", "Security", "Water storage", "Power backup for lifts"],
    images: [],
    map_url: null,
    seo_title: null,
    seo_description: null,
    details: {},
    created_at: ts,
    updated_at: ts,
    ...s,
  } as Property;
});

export const DEMO_REVIEWS: Review[] = [
  { name: "Sample review · Rahul M.", text: "They showed us only three flats, and all three fit our budget and needs. The paperwork was explained clearly, and the loan came through before the agreement.", rating: 5 },
  { name: "Sample review · Fatima S.", text: "We rented through Shine Properties. The agreement and police verification were done in two days, and we never had to chase anyone.", rating: 5 },
  { name: "Sample review · Anil & Priya", text: "Very patient team. They compared three new projects on carpet area and all-inclusive cost, which made our decision easy.", rating: 5 },
  { name: "Sample review · Joseph D.", text: "Sold our old flat and bought a bigger one through the same office. Smooth from start to finish.", rating: 5 },
  { name: "Sample review · Neha K.", text: "Honest advice on which societies are well maintained. That local knowledge is hard to find on listing websites.", rating: 4 },
  { name: "Sample review · Imran Q.", text: "Quick replies on WhatsApp and site visits on Sunday. Recommended for anyone moving to Mira Road.", rating: 5 },
].map((r, i) => ({ id: `demo-r${i + 1}`, source: "Google", review_date: null, published: true, sort_order: i, ...r }));

/** Builder partners and logos as shown on shineproperties.in (files in public/partners). */
export const PARTNERS_SEED: [string, string][] = [
  ["Mayfair", "/partners/mayfair.webp"],
  ["Vihang", "/partners/vihang.webp"],
  ["Sunteck", "/partners/sunteck.webp"],
  ["MICL", "/partners/micl.webp"],
  ["JP Infra", "/partners/jpinfra.webp"],
  ["Srishti Namaah", "/partners/srishti-namaah.webp"],
];
export const DEMO_PARTNERS: Partner[] = PARTNERS_SEED.map(([name, logo_url], i) => ({ id: `demo-p${i + 1}`, name, logo_url, sort_order: i, published: true }));

const now = new Date(Date.UTC(2026, 10, 20)).toISOString();
export const DEMO_POSTS: Post[] = [
  {
    slug: "buying-a-flat-in-mira-road-step-by-step",
    title: "Buying a flat in Mira Road: a step-by-step guide",
    excerpt: "From fixing your budget to collecting the keys — the steps, documents and checks that keep a Mira Road purchase smooth.",
    tags: ["Buying", "Mira Road"],
    cover_url: unsplash(IMGS.tower),
    content: `Mira Road East has grown into one of the most popular suburbs for families moving north from Mumbai. It offers good rail connectivity on the Western line, established schools and markets, and a steady supply of new projects. Here is how to buy well.

## 1. Fix an all-inclusive budget

The price in an advertisement is rarely the price you pay. Add stamp duty, registration, GST (for under-construction homes), society or development charges, legal fees and the cost of moving in. Ask your agent for an **all-inclusive cost sheet** before you visit.

## 2. Get your home-loan eligibility first

Banks decide how much you can borrow from your income, existing EMIs and age. Knowing this number before you start visiting saves time and avoids falling for a flat you cannot finance.

## 3. Choose new project or resale

| | New project | Resale |
|---|---|---|
| Possession | Months or years away (unless ready) | Immediate |
| Amenities | Usually newer: pool, gym, clubhouse | Varies by society |
| Checks | MahaRERA registration, approvals, builder track record | Title chain, society NOC, dues |

## 4. Compare on carpet area

Always compare flats on **carpet area** — the usable floor area inside the walls. Built-up and super built-up figures include walls, lobbies and shared spaces, and can make a smaller flat look bigger.

## 5. Verify before you pay a token

- For new projects: check the MahaRERA registration, the approved plan and the possession date on the MahaRERA website.
- For resale: check the title documents, share certificate, society NOC and that maintenance dues are cleared.

## 6. Agreement, registration and keys

The agreement for sale is stamped and registered at the sub-registrar office. After registration, the loan is disbursed and you receive possession.

**Need help?** Our office in Sheetal Nagar handles visits, verification, loans and registration in one place. [Send us your requirement on WhatsApp](/contact).`,
  },
  {
    slug: "carpet-area-vs-built-up-vs-super-built-up",
    title: "Carpet area vs built-up vs super built-up: what you actually get",
    excerpt: "Three numbers, one flat. Learn what each area figure means so you can compare Mira Road homes fairly.",
    tags: ["Buying", "Guides"],
    cover_url: unsplash(IMGS.living1),
    content: `When you look at flats in Mira Road, you will see three different area figures. Understanding them is the easiest way to avoid overpaying.

## Carpet area

The **usable floor area** inside the walls of your flat: bedrooms, living room, kitchen and bathrooms. Under RERA, developers must quote carpet area. This is the number to compare.

## Built-up area

Carpet area **plus** the thickness of the walls and, sometimes, balconies. It is typically noticeably larger than the carpet area.

## Super built-up area

Built-up area **plus** a share of common spaces such as lobbies, staircases, lift wells and the clubhouse. It is the largest of the three numbers and the least useful for comparison.

## How to compare two flats

1. Ask for the carpet area of each flat in writing.
2. Divide the all-inclusive price by the carpet area to get a true price per square foot.
3. Compare layouts, not just numbers: a well-planned 600 sq ft flat can feel bigger than a badly planned 650 sq ft one.

We share carpet-area figures and cost sheets for every flat we show you. [Browse new projects](/new-projects).`,
  },
  {
    slug: "renting-in-mira-road-leave-and-licence-checklist",
    title: "Renting in Mira Road: your leave and licence checklist",
    excerpt: "Documents, deposits and the registered agreement — everything tenants and owners need for a hassle-free rental.",
    tags: ["Renting", "Guides"],
    cover_url: unsplash(IMGS.living5),
    content: `Most rentals in Maharashtra use a **leave and licence agreement**, usually for 11 months. Here is what tenants and owners should have ready.

## For tenants

- Photo ID and address proof (Aadhaar, PAN)
- Passport-size photographs
- Employment or business proof
- Security deposit and first month's rent, paid by bank transfer

## For owners

- Ownership proof (agreement or share certificate)
- Society NOC for renting out, where the society requires it
- Photo ID and PAN

## The agreement

In Maharashtra, leave and licence agreements must be **registered**. Registration can be done online with biometric verification, so neither party needs to visit the sub-registrar office.

## Police verification

Tenant details must be submitted to the local police station. It protects both the owner and the tenant.

## Before you move in

- Note the condition of fittings and appliances, with photos.
- Agree in writing who pays maintenance, electricity and minor repairs.
- Keep receipts for the deposit and every rent payment.

Our office handles the registered agreement and police verification for every rental. [See flats for rent](/rent).`,
  },
].map((p, i) => ({
  id: `demo-b${i + 1}`,
  author: "Shine Properties",
  status: "published" as const,
  published_at: new Date(Date.UTC(2026, 10, 10 + i * 7)).toISOString(),
  seo_title: null,
  seo_description: null,
  created_at: now,
  updated_at: now,
  ...p,
}));
