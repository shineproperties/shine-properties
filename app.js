/* =========================================================
   Shine Properties — single page app
   Edit CONFIG and LISTINGS below to update the site.
   ========================================================= */

const CONFIG = {
  phone: "+919833010000",
  phoneDisplay: "098330 10000",
  whatsapp: "919833010000",
  email: "care@shineproperties.in",
  mapsEmbed: "https://www.google.com/maps?q=Shine+Properties+Sheetal+Nagar+Mira+Road+East+401107&output=embed",
  directions: "https://www.google.com/maps/dir/?api=1&destination=SHINE+PROPERTIES+Realestate+Agent+in+Miraroad,+Sheetal+Nagar,+Mira+Road+East,+Maharashtra+401107",
  reviewsUrl: "https://www.google.com/maps/search/?api=1&query=Shine+Properties+Sheetal+Nagar+Mira+Road+East",
  writeReviewUrl: "https://g.page/r/CeLIoi9z2oNkEAg/review",
  rating: "4.8",
  socials: [
    { key: "ig", name: "Instagram", url: "https://www.instagram.com/shinepropertiesmumbai" },
    { key: "fb", name: "Facebook", url: "https://www.facebook.com/Shine-Properties-103551015585458" },
    { key: "yt", name: "YouTube", url: "https://www.youtube.com/channel/UCQe-63QMLMIUkXfVzPSAZsQ" },
    { key: "x", name: "X (Twitter)", url: "https://twitter.com/shineproperty_" }
  ],
  // Add the MahaRERA agent registration number here to show it in the footer.
  rera: "",
  // 0 = Sunday ... 6 = Saturday. null = closed.
  hours: { 0: [10, 20], 1: null, 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] }
};

const IMG = (id, w = 1000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

/* SAMPLE LISTINGS — replace with the office's current properties.
   deal: "sale" | "rent"   project: true for new projects
   price: rupees (sale) or rupees per month (rent)            */
const LISTINGS = [
  {
    id: "sheetal-nagar-2bhk", deal: "sale", bhk: 2, price: 9800000, area: "Sheetal Nagar",
    title: "2 BHK with open balcony, Sheetal Nagar", carpet: 650, floor: "7th of 14", furnishing: "Semi-furnished",
    age: "8 years", parking: "1 covered", facing: "East",
    photos: ["1502672260266-1c1ef2d93688", "1484154218962-a197022b5858", "1505691938895-1758d7feb511"],
    summary: "A well-kept two-bedroom flat a short walk from Holy Cross Convent School and St. Joseph Church. Cross ventilation in the living room, a separate dry balcony off the kitchen, and society maintenance that has been kept up to date.",
    amenities: ["Lift", "Covered parking", "Security", "Power backup for lifts", "Children's play area"]
  },
  {
    id: "shanti-nagar-1bhk-rent", deal: "rent", bhk: 1, price: 18000, area: "Shanti Nagar",
    title: "1 BHK for rent near Shanti Nagar market", carpet: 410, floor: "3rd of 7", furnishing: "Furnished",
    age: "15 years", parking: "Open", facing: "North",
    photos: ["1522708323590-d24dbb6b0267", "1556909114-f6e7ad7d3136", "1540518614846-7eded433c457"],
    summary: "A compact furnished one-bedroom for a small family or working couple. Wardrobes, a fridge and a washing machine are included. Close to the market, schools and buses to Mira Road station.",
    amenities: ["Lift", "Furnished", "Water storage", "Near market"]
  },
  {
    id: "poonam-sagar-3bhk", deal: "sale", bhk: 3, price: 16500000, area: "Poonam Sagar",
    title: "3 BHK corner flat, Poonam Sagar Complex", carpet: 980, floor: "11th of 18", furnishing: "Unfurnished",
    age: "6 years", parking: "2 covered", facing: "West",
    photos: ["1560448204-e02f11c3d0e2", "1493809842364-78817add7ffb", "1505691938895-1758d7feb511"],
    summary: "A corner three-bedroom with windows on two sides and a larger master bedroom with attached bath. Society has a gym and garden. Good for families moving up from a two-bedroom.",
    amenities: ["Gym", "Garden", "Two lifts", "Covered parking", "CCTV", "Clubhouse"]
  },
  {
    id: "hatkesh-2bhk-rent", deal: "rent", bhk: 2, price: 26000, area: "Hatkesh",
    title: "2 BHK for rent, Hatkesh Udyog area", carpet: 620, floor: "5th of 12", furnishing: "Semi-furnished",
    age: "10 years", parking: "1 covered", facing: "East",
    photos: ["1554995207-c18c203602cb", "1484154218962-a197022b5858", "1540518614846-7eded433c457"],
    summary: "A semi-furnished two-bedroom in a gated society with modular kitchen and wardrobes in both bedrooms. Family preferred. Eleven-month leave and licence with police verification handled by our office.",
    amenities: ["Gated society", "Lift", "Covered parking", "Security", "Modular kitchen"]
  },
  {
    id: "kanakia-1bhk", deal: "sale", bhk: 1, price: 6200000, area: "Kanakia",
    title: "1 BHK resale near Kanakia Road", carpet: 400, floor: "4th of 9", furnishing: "Semi-furnished",
    age: "12 years", parking: "Open", facing: "South",
    photos: ["1586023492125-27b2c045efd7", "1556909114-f6e7ad7d3136", "1505691938895-1758d7feb511"],
    summary: "A first-home size one-bedroom with a separate kitchen and a usable balcony. Clear title, society NOC available, and eligible for a home loan with most banks.",
    amenities: ["Lift", "Security", "Loan eligible", "Near schools"]
  },
  {
    id: "mira-road-new-2bhk", deal: "sale", project: true, bhk: 2, price: 11200000, area: "Mira Road East",
    title: "2 BHK in a new project, Mira Road East", carpet: 640, floor: "Choice of floors", furnishing: "Unfurnished",
    age: "Under construction", parking: "Stack parking", facing: "Multiple",
    photos: ["1545324418-cc1a3fa10c00", "1600585154340-be6161a56a0c", "1493809842364-78817add7ffb"],
    summary: "Two-bedroom homes in an under-construction tower with podium amenities. We share the MahaRERA registration, payment plan and builder documents on request so you can compare it with resale options before you visit.",
    amenities: ["MahaRERA registered", "Podium garden", "Swimming pool", "Gym", "Clubhouse", "Multi-level parking"]
  },
  {
    id: "beverly-park-3bhk-rent", deal: "rent", bhk: 3, price: 42000, area: "Beverly Park",
    title: "3 BHK for rent, Beverly Park", carpet: 1050, floor: "9th of 16", furnishing: "Furnished",
    age: "7 years", parking: "1 covered", facing: "North-East",
    photos: ["1507089947368-19c1da9775ae", "1484154218962-a197022b5858", "1540518614846-7eded433c457"],
    summary: "A spacious furnished three-bedroom with air conditioning in all rooms. The society has a pool and gym. Suited to a family relocating to Mira Road.",
    amenities: ["Swimming pool", "Gym", "Furnished", "Covered parking", "Security"]
  },
  {
    id: "pleasant-park-2bhk", deal: "sale", bhk: 2, price: 10500000, area: "Pleasant Park",
    title: "2 BHK near Pleasant Park", carpet: 670, floor: "2nd of 7", furnishing: "Semi-furnished",
    age: "14 years", parking: "1 open", facing: "East",
    photos: ["1493809842364-78817add7ffb", "1556909114-f6e7ad7d3136", "1505691938895-1758d7feb511"],
    summary: "A lower-floor two-bedroom in a quiet lane, good for elderly parents. Recently repainted with new plumbing in both bathrooms.",
    amenities: ["Lift", "Quiet lane", "Near hospital", "Security"]
  }
];

const AREAS = ["Sheetal Nagar", "Shanti Nagar", "Poonam Sagar", "Hatkesh", "Kanakia", "Beverly Park", "Pleasant Park", "Mira Road East"];

const BUDGETS = {
  sale: [
    { v: "0-7000000", t: "Up to ₹70 L" },
    { v: "7000000-10000000", t: "₹70 L – ₹1 Cr" },
    { v: "10000000-15000000", t: "₹1 Cr – ₹1.5 Cr" },
    { v: "15000000-999999999", t: "Above ₹1.5 Cr" }
  ],
  rent: [
    { v: "0-20000", t: "Up to ₹20,000" },
    { v: "20000-30000", t: "₹20,000 – ₹30,000" },
    { v: "30000-999999", t: "Above ₹30,000" }
  ]
};

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $("#app");

function formatPrice(p, deal) {
  if (deal === "rent") return `₹${p.toLocaleString("en-IN")}`;
  if (p >= 10000000) return `₹${(p / 10000000).toFixed(p % 10000000 === 0 ? 0 : 2).replace(/\.?0+$/, "")} Cr`;
  return `₹${(p / 100000).toFixed(0)} L`;
}
const priceSuffix = (l) => (l.deal === "rent" ? "<small> / month</small>" : "");
const dealLabel = (l) => (l.project ? "New project" : l.deal === "rent" ? "For rent" : "For sale");
const dealClass = (l) => (l.project ? "project" : l.deal === "rent" ? "rent" : "");
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

const store = {
  get() { try { return JSON.parse(localStorage.getItem("shine-saved") || "[]"); } catch { return []; } },
  set(v) { try { localStorage.setItem("shine-saved", JSON.stringify(v)); } catch { /* storage unavailable */ } }
};
let saved = store.get();
let memorySaved = saved;

function isSaved(id) { return memorySaved.includes(id); }
function toggleSaved(id) {
  memorySaved = isSaved(id) ? memorySaved.filter((x) => x !== id) : [...memorySaved, id];
  store.set(memorySaved);
  toast(isSaved(id) ? "Saved to your shortlist" : "Removed from your shortlist");
  return isSaved(id);
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

function nowIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { day: days[get("weekday")], hour: Number(get("hour")) + Number(get("minute")) / 60 };
}
function openStatus() {
  const { day, hour } = nowIST();
  const today = CONFIG.hours[day];
  if (today && hour >= today[0] && hour < today[1]) return { open: true, text: "Open now · until 8 PM" };
  for (let i = 0; i < 7; i++) {
    const d = (day + i) % 7;
    const h = CONFIG.hours[d];
    if (!h) continue;
    if (i === 0 && hour < h[0]) return { open: false, text: "Closed · opens 10 AM today" };
    if (i === 0) continue;
    const name = i === 1 ? "tomorrow" : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d];
    return { open: false, text: `Closed · opens ${name} 10 AM` };
  }
  return { open: false, text: "Closed" };
}

/* ---------------- icons ---------------- */
const ICON = {
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 8.2a5.5 5.5 0 0 0-1.5-3.9 5.5 5.5 0 0 0-3.9-1.5C15 2.7 9 2.7 7.5 2.8a5.5 5.5 0 0 0-3.9 1.5 5.5 5.5 0 0 0-1.5 3.9C2 9.7 2 14.3 2.1 15.8a5.5 5.5 0 0 0 1.5 3.9 5.5 5.5 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.5 5.5 0 0 0 3.9-1.5 5.5 5.5 0 0 0 1.5-3.9c.1-1.5.1-6.1 0-7.6zM19.8 18a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-6.1.4s-4.9.1-6.1-.4A3 3 0 0 1 4.2 18c-.5-1.2-.4-4-.4-6s-.1-4.9.4-6.1A3 3 0 0 1 5.9 4.2C7.1 3.7 9.9 3.8 12 3.8s4.9-.1 6.1.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 6.1s.1 4.9-.4 6z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6A21 21 0 0 0 14.7 2.5C12.3 2.5 10.8 4 10.8 6.6v1.9H8.3v3h2.5v10h3.2v-10h2.6l.4-3z"/></svg>',
  yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>'
};

const socialIcons = () => CONFIG.socials.map((s) =>
  `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}">${ICON[s.key]}</a>`).join("");

function renderSocials(root = document) {
  $$("[data-socials]", root).forEach((el) => { el.innerHTML = socialIcons(); });
  $$("[data-socials-list]", root).forEach((el) => {
    el.innerHTML = CONFIG.socials.map((s) =>
      `<li><a href="${s.url}" target="_blank" rel="noopener">${ICON[s.key]}<span>${s.name}</span></a></li>`).join("");
  });
}

const SVC_ICONS = {
  resale: '<svg viewBox="0 0 40 40"><path d="M6 34V16L20 6l14 10v18H24V24h-8v10z"/><path d="M28 4v6"/></svg>',
  rent: '<svg viewBox="0 0 40 40"><circle cx="13" cy="20" r="6"/><path d="M19 20h16M30 20v5M35 20v4"/></svg>',
  project: '<svg viewBox="0 0 40 40"><path d="M8 34V10h14v24M22 16h10v18M4 34h32M12 15h2M12 21h2M12 27h2M26 22h2M26 28h2"/></svg>',
  loans: '<svg viewBox="0 0 40 40"><rect x="5" y="11" width="30" height="20" rx="3"/><path d="M5 17h30M10 25h7"/></svg>',
  interiors: '<svg viewBox="0 0 40 40"><path d="M6 24v-6a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v6M4 24h32v6H4zM8 30v4M32 30v4"/></svg>',
  manage: '<svg viewBox="0 0 40 40"><path d="M8 6h18l6 6v22H8z"/><path d="M26 6v6h6M13 20h14M13 26h10"/></svg>'
};

const SERVICES = [
  { key: "resale", name: "Resale flats", line: "Ready homes across Mira Road, with title and society papers checked before you pay a token." },
  { key: "rent", name: "Rentals", line: "Flats for families and working professionals, with the leave and licence and police verification handled." },
  { key: "project", name: "New projects", line: "Under-construction and ready-possession projects, compared on carpet area, payment plan and MahaRERA details." },
  { key: "loans", name: "Home loans", line: "Help with eligibility, documents and bank tie-ups so your loan is sanctioned before the agreement." },
  { key: "interiors", name: "Interior design", line: "Fit-outs for newly bought flats: modular kitchens, wardrobes, false ceilings and full turnkey work." },
  { key: "manage", name: "Property management", line: "For owners living away: tenant search, rent follow-up, renewals and upkeep of your flat." }
];

/* ---------------- shared pieces ---------------- */
function card(l) {
  return `
  <article class="prop-card">
    <div class="prop-media">
      <img src="${IMG(l.photos[0], 800)}" alt="${l.title}" loading="lazy" onerror="this.remove()">
      <span class="prop-badge ${dealClass(l)}">${dealLabel(l)}</span>
      <button class="save-btn" data-save="${l.id}" aria-pressed="${isSaved(l.id)}" aria-label="Save ${l.title} to shortlist">${ICON.heart}</button>
    </div>
    <div class="prop-body">
      <p class="prop-price">${formatPrice(l.price, l.deal)}${priceSuffix(l)}</p>
      <h3 class="prop-title"><a href="#/property/${l.id}">${l.title}</a></h3>
      <p class="prop-meta"><span>${l.bhk} BHK</span><span>${l.carpet} sq ft carpet</span><span>${l.area}</span></p>
    </div>
  </article>`;
}

function hoursTable() {
  const { day } = nowIST();
  const order = [1, 2, 3, 4, 5, 6, 0];
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return `<table class="hours"><caption class="sr-only">Office hours</caption><tbody>
    ${order.map((d) => `<tr class="${d === day ? "today" : ""}"><th scope="row">${names[d]}</th><td>${CONFIG.hours[d] ? "10:00 AM – 8:00 PM" : "Closed"}</td></tr>`).join("")}
  </tbody></table>`;
}

function stars() { return `<span class="stars" aria-hidden="true">${ICON.star.repeat(5)}</span>`; }

/* ---------------- views ---------------- */
const views = {};

views.home = () => {
  const status = openStatus();
  const featured = LISTINGS.slice(0, 3);
  return `
  <section class="hero hero-load">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1>Your next home in Mira Road starts in Sheetal Nagar.</h1>
        <p class="lede">Shine Properties helps families buy, rent and sell flats across Mira Road East. Tell us what you need and we will line up homes worth visiting, with the paperwork checked before you sign.</p>

        <form class="finder" id="finder" aria-labelledby="finder-title">
          <p class="finder-title" id="finder-title">What are you looking for?</p>
          <div class="seg" role="group" aria-label="Buy or rent">
            <button type="button" data-deal="sale" aria-pressed="true">Buy</button>
            <button type="button" data-deal="rent" aria-pressed="false">Rent</button>
            <button type="button" data-deal="project" aria-pressed="false">New project</button>
          </div>
          <div class="finder-fields">
            <div class="full">
              <span class="field-label" id="bhk-label">Bedrooms</span>
              <div class="chips" role="group" aria-labelledby="bhk-label">
                ${[1, 2, 3].map((n) => `<button type="button" class="chip" data-bhk="${n}" aria-pressed="false">${n} BHK</button>`).join("")}
                <button type="button" class="chip" data-bhk="4" aria-pressed="false">4 BHK +</button>
              </div>
            </div>
            <div>
              <label for="f-budget">Budget</label>
              <select id="f-budget"></select>
            </div>
            <div>
              <label for="f-area">Area</label>
              <select id="f-area">
                <option value="">Anywhere in Mira Road</option>
                ${AREAS.map((a) => `<option>${a}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="finder-actions">
            <button type="submit" class="btn btn-sun">Show matching homes</button>
            <button type="button" class="btn btn-ghost-light" id="finder-wa">${ICON.wa} Send on WhatsApp</button>
          </div>
        </form>
      </div>

      <div class="hero-visual">
        <img src="${IMG("1545324418-cc1a3fa10c00", 1200)}" alt="Residential towers in a Mumbai suburb" onerror="this.remove()">
        <div class="hero-tags">
          <span class="tag-pill"><span class="dot ${status.open ? "" : "closed"}"></span>${status.text}</span>
          <span class="tag-pill"><span class="star">★</span> ${CONFIG.rating} on Google</span>
        </div>
      </div>
    </div>
  </section>

  <section class="facts" aria-label="At a glance">
    <div class="wrap facts-row">
      <div class="fact"><strong>${CONFIG.rating} ★</strong><span>Google rating</span></div>
      <div class="fact"><strong>300+</strong><span>Properties listed in Mira Road</span></div>
      <div class="fact"><strong>6 days</strong><span>Open Tuesday to Sunday</span></div>
      <div class="fact"><strong>One office</strong><span>Buy, rent, loans and interiors</span></div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <h2>Homes on our list this week</h2>
        <a class="text-link" href="#/properties">See all properties</a>
      </div>
      <div class="prop-grid">${featured.map(card).join("")}</div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="section-head">
        <h2>What we handle for you</h2>
        <p>Most clients come to us for one flat and stay for the loan, the agreement and the interiors. You deal with one office from search to keys.</p>
      </div>
      <div class="svc-list">
        ${SERVICES.map((s) => `
          <a class="svc-row" href="#/services?s=${s.key}">
            <span class="svc-icon" aria-hidden="true">${SVC_ICONS[s.key]}</span>
            <h3>${s.name}</h3>
            <p>${s.line}</p>
            <span class="go" aria-hidden="true">${ICON.arrow}</span>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <section class="section dark">
    <div class="wrap">
      <div class="section-head">
        <h2>How buying with us works</h2>
        <p>The same four steps whether you are buying your first 1 BHK or moving into a bigger flat.</p>
      </div>
      <ol class="steps">
        <li><h3>Tell us your requirement</h3><p>Budget, size, area and when you need to move. A call or a WhatsApp message is enough.</p></li>
        <li><h3>Shortlist and visit</h3><p>We send a short list, not fifty links, and take you to the flats on a day that suits you.</p></li>
        <li><h3>Check papers and arrange the loan</h3><p>Title, society NOC, carpet area and charges are verified. We help get your loan sanctioned.</p></li>
        <li><h3>Agreement and keys</h3><p>Registration, stamp duty and the society transfer are done with you, step by step.</p></li>
      </ol>
    </div>
  </section>

  <section class="section">
    <div class="wrap area-wrap">
      <div>
        <h2>Areas we cover</h2>
        <p class="lede">We work across Mira Road East every day and know which societies are well run, which lanes flood in the monsoon and where the new projects are coming up.</p>
      </div>
      <div class="area-links">
        ${AREAS.map((a) => {
          const n = LISTINGS.filter((l) => l.area === a).length;
          return `<a href="#/properties?area=${encodeURIComponent(a)}">${a}${n ? ` <span>${n} listed</span>` : ""}</a>`;
        }).join("")}
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap visit-grid">
      <div class="panel panel-mist">
        <div class="rating-big"><strong>${CONFIG.rating}</strong>${stars()}</div>
        <p class="rating-note">Our rating on Google, from clients who bought, sold and rented through our office. Read what they wrote, or add your own review.</p>
        <div class="btn-row">
          <a class="btn btn-ink" href="${CONFIG.reviewsUrl}" target="_blank" rel="noopener">Read reviews on Google</a>
          <a class="btn btn-line" href="${CONFIG.writeReviewUrl}" target="_blank" rel="noopener">Write a review</a>
        </div>
      </div>
      <div class="panel visit-info">
        <h3>Visit the office</h3>
        <address>6, Green Meadows, St. Joseph Church, near Holy Cross Convent School, Sheetal Nagar, Mira Road East 401107</address>
        ${hoursTable()}
        <div class="btn-row">
          <a class="btn btn-sun" href="${CONFIG.directions}" target="_blank" rel="noopener">Get directions</a>
          <a class="btn btn-line" href="tel:${CONFIG.phone}">Call ${CONFIG.phoneDisplay}</a>
        </div>
      </div>
    </div>
  </section>

  ${ctaBand()}`;
};

function ctaBand() {
  return `
  <section class="cta-band section-tight">
    <div class="wrap cta-inner">
      <div>
        <h2>Not seeing the right flat yet?</h2>
        <p>Many homes never reach the internet. Send us your requirement and we will call you back with what is available this week.</p>
      </div>
      <div class="btn-row" style="margin-top:0">
        <a class="btn btn-ink" href="${waLink("Hi Shine Properties, I am looking for a flat in Mira Road. ")}" target="_blank" rel="noopener">${ICON.wa} WhatsApp us</a>
        <a class="btn btn-line" href="#/contact">Send your requirement</a>
      </div>
    </div>
  </section>`;
}

/* ----- properties ----- */
views.properties = (q) => {
  const deal = q.get("deal") || "all";
  return `
  <section class="page-head">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span>Properties</span></nav>
      <h1>Flats for sale and rent in Mira Road</h1>
      <p class="lede">A selection of what our office has right now. Filter by budget, size and area, or save flats to your shortlist and send them to us in one message.</p>
    </div>
  </section>

  <div class="filters">
    <form class="wrap filter-row" id="filters" aria-label="Filter properties">
      <div class="f f-deal">
        <span class="sr-only" id="deal-l">Listing type</span>
        <div class="seg seg-light" role="group" aria-labelledby="deal-l">
          ${[["all", "All"], ["sale", "Buy"], ["rent", "Rent"], ["project", "New projects"]].map(([v, t]) =>
            `<button type="button" data-deal="${v}" aria-pressed="${deal === v}">${t}</button>`).join("")}
        </div>
      </div>
      <div class="f">
        <label for="p-bhk">Bedrooms</label>
        <select id="p-bhk" name="bhk">
          <option value="">Any</option>
          <option value="1">1 BHK</option><option value="2">2 BHK</option><option value="3">3 BHK</option><option value="4">4 BHK +</option>
        </select>
      </div>
      <div class="f">
        <label for="p-budget">Budget</label>
        <select id="p-budget" name="budget"></select>
      </div>
      <div class="f">
        <label for="p-area">Area</label>
        <select id="p-area" name="area">
          <option value="">All areas</option>
          ${AREAS.map((a) => `<option>${a}</option>`).join("")}
        </select>
      </div>
      <div class="f">
        <label for="p-sort">Sort by</label>
        <select id="p-sort" name="sort">
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="size">Largest carpet area</option>
        </select>
      </div>
    </form>
  </div>

  <section class="wrap" style="padding-bottom: clamp(3rem,6vw,5rem)">
    <div class="result-bar">
      <p class="result-count" id="result-count" aria-live="polite"></p>
      <div class="btn-row" style="margin:0; align-items:center">
        <button type="button" class="clear-link text-link" id="clear-filters">Clear filters</button>
        <button type="button" class="saved-toggle" id="saved-toggle" aria-pressed="${q.get("saved") === "1"}">${ICON.heart} Shortlist <span id="saved-count"></span></button>
      </div>
    </div>
    <div id="results"></div>
  </section>
  ${ctaBand()}`;
};

function budgetOptions(select, deal, value = "") {
  const key = deal === "rent" ? "rent" : deal === "all" ? null : "sale";
  if (!key) {
    select.innerHTML = `<option value="">Pick a type first</option>`;
    select.disabled = true;
    return;
  }
  select.disabled = false;
  select.innerHTML = `<option value="">Any budget</option>` +
    BUDGETS[key].map((b) => `<option value="${b.v}" ${b.v === value ? "selected" : ""}>${b.t}</option>`).join("");
}

function initProperties(q) {
  const form = $("#filters");
  const state = {
    deal: q.get("deal") || "all",
    bhk: q.get("bhk") || "",
    budget: q.get("budget") || "",
    area: q.get("area") || "",
    sort: q.get("sort") || "new",
    saved: q.get("saved") === "1"
  };
  $("#p-bhk").value = state.bhk;
  $("#p-area").value = state.area;
  $("#p-sort").value = state.sort;
  budgetOptions($("#p-budget"), state.deal, state.budget);

  const syncUrl = () => {
    const p = new URLSearchParams();
    Object.entries(state).forEach(([k, v]) => {
      if (k === "saved") { if (v) p.set("saved", "1"); return; }
      if (v && !(k === "deal" && v === "all") && !(k === "sort" && v === "new")) p.set(k, v);
    });
    const qs = p.toString();
    history.replaceState(null, "", `#/properties${qs ? "?" + qs : ""}`);
  };

  const render = () => {
    let list = LISTINGS.filter((l) => {
      if (state.saved && !isSaved(l.id)) return false;
      if (state.deal === "project" && !l.project) return false;
      if (state.deal === "sale" && l.deal !== "sale") return false;
      if (state.deal === "rent" && l.deal !== "rent") return false;
      if (state.bhk && (state.bhk === "4" ? l.bhk < 4 : l.bhk !== Number(state.bhk))) return false;
      if (state.area && l.area !== state.area) return false;
      if (state.budget) {
        const [lo, hi] = state.budget.split("-").map(Number);
        if (l.price < lo || l.price > hi) return false;
      }
      return true;
    });
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    if (state.sort === "size") list.sort((a, b) => b.carpet - a.carpet);

    $("#saved-count").textContent = memorySaved.length ? `(${memorySaved.length})` : "";
    $("#result-count").innerHTML = `${list.length} ${list.length === 1 ? "home" : "homes"} <span>${state.saved ? "in your shortlist" : "match your filters"}</span>`;

    if (!list.length) {
      $("#results").innerHTML = state.saved ? `
        <div class="empty">
          <h2>Your shortlist is empty</h2>
          <p>Tap the heart on any flat to save it here. Your shortlist stays on this device.</p>
          <div class="btn-row"><button type="button" class="btn btn-ink" data-act="show-all">Browse all properties</button></div>
        </div>` : `
        <div class="empty">
          <h2>No homes match these filters</h2>
          <p>Try a wider budget or another area. Or send us your requirement — we often have flats that are not listed online yet.</p>
          <div class="btn-row">
            <button type="button" class="btn btn-line" data-act="clear">Clear filters</button>
            <a class="btn btn-ink" href="${waLink(requirementText(state))}" target="_blank" rel="noopener">${ICON.wa} Send requirement</a>
          </div>
        </div>`;
    } else {
      const shortlistCta = state.saved ? `<div class="btn-row" style="margin:0 0 1.5rem"><a class="btn btn-sun" target="_blank" rel="noopener" href="${waLink("Hi Shine Properties, I would like to know more about these flats:\n" + list.map((l) => `• ${l.title} (${formatPrice(l.price, l.deal)})`).join("\n"))}">${ICON.wa} Send my shortlist on WhatsApp</a></div>` : "";
      $("#results").innerHTML = shortlistCta + `<div class="prop-grid">${list.map(card).join("")}</div>`;
    }
    syncUrl();
  };

  $$(".seg button", form).forEach((b) => b.addEventListener("click", () => {
    state.deal = b.dataset.deal;
    $$(".seg button", form).forEach((x) => x.setAttribute("aria-pressed", x === b));
    state.budget = "";
    budgetOptions($("#p-budget"), state.deal);
    render();
  }));
  form.addEventListener("change", (e) => {
    if (e.target.name) state[e.target.name] = e.target.value;
    render();
  });
  const clearAll = () => {
    Object.assign(state, { deal: "all", bhk: "", budget: "", area: "", sort: "new", saved: false });
    $$(".seg button", form).forEach((x) => x.setAttribute("aria-pressed", x.dataset.deal === "all"));
    $("#p-bhk").value = ""; $("#p-area").value = ""; $("#p-sort").value = "new";
    $("#saved-toggle").setAttribute("aria-pressed", "false");
    budgetOptions($("#p-budget"), "all");
    render();
  };
  $("#clear-filters").addEventListener("click", clearAll);
  $("#saved-toggle").addEventListener("click", (e) => {
    state.saved = !state.saved;
    e.currentTarget.setAttribute("aria-pressed", state.saved);
    render();
  });
  $("#results").addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "clear" || act === "show-all") clearAll();
  });
  document.addEventListener("shortlist-change", render, { once: false });
  currentCleanup = () => document.removeEventListener("shortlist-change", render);
  render();
}

function requirementText(s) {
  const parts = ["Hi Shine Properties, I am looking for"];
  parts.push(s.bhk ? `a ${s.bhk === "4" ? "4 BHK or larger" : s.bhk + " BHK"} flat` : "a flat");
  parts.push(s.deal === "rent" ? "on rent" : s.deal === "project" ? "in a new project" : "to buy");
  parts.push(s.area ? `in ${s.area}, Mira Road` : "in Mira Road");
  if (s.budget) {
    const key = s.deal === "rent" ? "rent" : "sale";
    const b = BUDGETS[key].find((x) => x.v === s.budget);
    if (b) parts.push(`with a budget of ${b.t}`);
  }
  return parts.join(" ") + ".";
}

/* ----- property detail ----- */
views.property = (q, id) => {
  const l = LISTINGS.find((x) => x.id === id);
  if (!l) return views.notfound();
  const similar = LISTINGS.filter((x) => x.id !== l.id && x.deal === l.deal).slice(0, 3);
  const msg = `Hi Shine Properties, I am interested in "${l.title}" (${formatPrice(l.price, l.deal)}${l.deal === "rent" ? "/month" : ""}). Is it still available? When can I visit?`;
  return `
  <section class="wrap" style="padding-top: clamp(1.5rem,4vw,2.5rem)">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="#/properties">Properties</a><span aria-hidden="true">/</span><span>${l.area}</span></nav>
    <div class="detail-grid">
      <div>
        <div class="gallery-main"><img id="g-main" src="${IMG(l.photos[0], 1400)}" alt="${l.title}, photo 1" onerror="this.remove()"></div>
        <div class="thumbs" role="group" aria-label="Photos">
          ${l.photos.map((p, i) => `<button type="button" data-photo="${p}" data-i="${i + 1}" aria-current="${i === 0}" aria-label="Show photo ${i + 1}"><img src="${IMG(p, 240)}" alt="" loading="lazy" onerror="this.remove()"></button>`).join("")}
        </div>

        <h1 class="detail-title">${l.title}</h1>
        <p class="detail-loc">${l.area}, Mira Road East · ${dealLabel(l)}</p>
        <p class="detail-price-m">${formatPrice(l.price, l.deal)}${priceSuffix(l)}</p>

        <dl class="spec-list">
          <div><dt>Configuration</dt><dd>${l.bhk} BHK</dd></div>
          <div><dt>Carpet area</dt><dd>${l.carpet} sq ft</dd></div>
          <div><dt>Floor</dt><dd>${l.floor}</dd></div>
          <div><dt>Furnishing</dt><dd>${l.furnishing}</dd></div>
          <div><dt>Building age</dt><dd>${l.age}</dd></div>
          <div><dt>Parking</dt><dd>${l.parking}</dd></div>
        </dl>

        <div class="detail-body">
          <h2>About this flat</h2>
          <p>${l.summary}</p>
          <h2>In the society</h2>
          <ul class="amenities">${l.amenities.map((a) => `<li>${a}</li>`).join("")}</ul>
        </div>
      </div>

      <aside class="panel enquire" aria-label="Enquire about this flat">
        <p class="price">${formatPrice(l.price, l.deal)}${l.deal === "rent" ? '<small style="font-size:1rem;font-weight:500;color:var(--stone)"> / month</small>' : ""}</p>
        <p class="price-note">${l.deal === "rent" ? "Deposit and brokerage shared on call." : "Price is negotiable. Ask us for the all-inclusive cost."}</p>
        <a class="btn btn-ink" href="${waLink(msg)}" target="_blank" rel="noopener">${ICON.wa} Ask about this flat</a>
        <a class="btn btn-line" href="tel:${CONFIG.phone}">${ICON.phone} Call ${CONFIG.phoneDisplay}</a>
        <button type="button" class="btn btn-line" data-save-detail="${l.id}" aria-pressed="${isSaved(l.id)}">${isSaved(l.id) ? "Saved to shortlist" : "Save to shortlist"}</button>
        <div class="checklist">
          <h3>Before you decide, we will show you</h3>
          <ul>
            ${["Exact carpet area, not just built-up", "The all-inclusive price, with stamp duty and registration", "Society maintenance and transfer charges", "Title and ownership documents", "MahaRERA details, where they apply"].map((t) => `<li>${ICON.check}<span>${t}</span></li>`).join("")}
          </ul>
        </div>
      </aside>
    </div>
  </section>

  ${similar.length ? `
  <section class="section">
    <div class="wrap">
      <div class="section-head"><h2>Similar homes</h2><a class="text-link" href="#/properties?deal=${l.deal}">See all ${l.deal === "rent" ? "rentals" : "flats for sale"}</a></div>
      <div class="prop-grid">${similar.map(card).join("")}</div>
    </div>
  </section>` : ""}`;
};

/* ----- services ----- */
const SERVICE_DETAIL = {
  resale: ["Shortlists matched to your budget, size and preferred lanes", "Site visits arranged at times that suit you, including Sundays", "Title, society NOC and share certificate checked before token", "Price negotiation with the seller", "Agreement, stamp duty, registration and society transfer"],
  rent: ["Flats for families, couples and working professionals", "Owner and tenant meetings at our office", "Leave and licence agreement registered online", "Police verification of tenants", "Help with renewal when the term ends"],
  project: ["Comparison of projects by carpet area, not saleable area", "MahaRERA registration and possession dates checked", "Payment plans and offers explained in plain numbers", "Visits to sample flats and the site", "Booking and builder paperwork"],
  loans: ["Loan eligibility worked out before you start visiting", "Document checklist for salaried and self-employed buyers", "Applications with banks and housing finance companies", "Coordination with the bank for valuation and disbursal"],
  interiors: ["Modular kitchens and wardrobes", "False ceilings, lighting and electrical work", "Painting, flooring and bathroom upgrades", "Turnkey fit-outs for newly bought flats"],
  manage: ["Tenant search and verification", "Rent follow-up and renewals", "Repairs and upkeep coordinated on your behalf", "Useful for owners working outside Mumbai or abroad"]
};

views.services = () => `
  <section class="page-head">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span>Services</span></nav>
      <h1>Everything between choosing a flat and moving in</h1>
      <p class="lede">Shine Property Mgt. Services Pvt. Ltd. works with buyers, sellers, tenants and owners across Mira Road. Pick what you need below.</p>
      <nav class="jump" aria-label="Jump to a service">${SERVICES.map((s) => `<a href="#/services?s=${s.key}">${s.name}</a>`).join("")}</nav>
    </div>
  </section>
  <section class="wrap" style="padding-bottom: clamp(2rem,5vw,4rem)">
    ${SERVICES.map((s) => `
      <article class="svc-block" id="svc-${s.key}">
        <div>
          <span class="svc-icon" aria-hidden="true" style="display:block;margin-bottom:1rem">${SVC_ICONS[s.key]}</span>
          <h2>${s.name}</h2>
          <p class="intro">${s.line}</p>
        </div>
        <div>
          <ul>${SERVICE_DETAIL[s.key].map((d) => `<li>${d}</li>`).join("")}</ul>
          <div class="btn-row">
            <a class="btn btn-ink" href="${waLink(`Hi Shine Properties, I would like help with ${s.name.toLowerCase()}.`)}" target="_blank" rel="noopener">${ICON.wa} Ask about ${s.name.toLowerCase()}</a>
            ${s.key === "resale" || s.key === "rent" || s.key === "project" ? `<a class="btn btn-line" href="#/properties?deal=${s.key === "resale" ? "sale" : s.key}">View listings</a>` : ""}
          </div>
        </div>
      </article>`).join("")}
  </section>
  ${ctaBand()}`;

/* ----- about ----- */
views.about = () => `
  <section class="page-head">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span>About</span></nav>
      <h1>A neighbourhood office, not a listings portal</h1>
    </div>
  </section>
  <section class="wrap about-grid" style="padding-bottom: clamp(3rem,6vw,5rem)">
    <div class="prose">
      <p class="lede">Shine Properties is a real estate office in Sheetal Nagar, Mira Road East, next to St. Joseph Church and Holy Cross Convent School.</p>
      <p>We help people buy, sell and rent homes in Mira Road. Most of our clients are families moving within the area or moving here from the city, and many come back to us when it is time to rent out the old flat or move to a bigger one.</p>
      <p>Because we work in one area, we know the societies, the builders and the owners. That means fewer wasted visits for you, and a clearer picture of what a flat is really worth before you make an offer.</p>
      <p>We also handle the parts that usually cause stress: the loan, the agreement, the registration, the society transfer and, if you want it, the interiors. One office, from the first visit to the day you get your keys.</p>
      <div class="btn-row">
        <a class="btn btn-ink" href="#/contact">Talk to us</a>
        <a class="btn btn-line" href="#/properties">See properties</a>
      </div>
    </div>
    <div class="about-photo"><img src="${IMG("1560448204-e02f11c3d0e2", 1000)}" alt="Bright living room in an apartment" loading="lazy" onerror="this.remove()"></div>
  </section>
  <section class="section dark">
    <div class="wrap">
      <div class="section-head"><h2>How we work</h2></div>
      <div class="principles">
        <div><h3>Papers before promises</h3><p class="muted">We check title, carpet area and charges before you pay a token, not after.</p></div>
        <div><h3>A short list</h3><p class="muted">You see the few flats that actually fit, not every listing in the area.</p></div>
        <div><h3>Straight numbers</h3><p class="muted">You get the all-inclusive cost upfront, including stamp duty, registration and society charges.</p></div>
      </div>
    </div>
  </section>
  ${ctaBand()}`;

/* ----- contact ----- */
views.contact = () => `
  <section class="page-head">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><span>Contact</span></nav>
      <h1>Tell us what you are looking for</h1>
      <p class="lede">Fill this in and it opens WhatsApp with your message ready to send. We usually reply the same day during office hours.</p>
    </div>
  </section>
  <section class="wrap contact-grid" style="padding-bottom: clamp(3rem,6vw,5rem)">
    <form class="panel" id="contact-form" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="c-name">Your name</label>
          <input id="c-name" name="name" autocomplete="name" required>
          <p class="error" id="c-name-err">Enter your name so we know who to ask for.</p>
        </div>
        <div class="field">
          <label for="c-phone">Phone number</label>
          <input id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number" required>
          <p class="error" id="c-phone-err">Enter a 10-digit mobile number.</p>
        </div>
        <div class="field">
          <label for="c-need">I want to</label>
          <select id="c-need" name="need">
            <option>Buy a flat</option><option>Rent a flat</option><option>Sell my flat</option>
            <option>Rent out my flat</option><option>Get a home loan</option><option>Get interiors done</option>
          </select>
        </div>
        <div class="field">
          <label for="c-bhk">Size <span class="hint">(optional)</span></label>
          <select id="c-bhk" name="bhk">
            <option value="">Not sure yet</option><option>1 RK</option><option>1 BHK</option><option>2 BHK</option><option>3 BHK</option><option>4 BHK +</option>
          </select>
        </div>
        <div class="field full">
          <label for="c-msg">Anything else? <span class="hint">(optional)</span></label>
          <textarea id="c-msg" name="msg" placeholder="Budget, preferred area, when you want to move, parking, pets…"></textarea>
        </div>
      </div>
      <div class="form-foot">
        <button type="submit" class="btn btn-ink">${ICON.wa} Send on WhatsApp</button>
        <button type="button" class="btn btn-line" id="c-email">Send by email instead</button>
        <p>We use your details only to reply to this enquiry.</p>
      </div>
    </form>

    <div class="panel panel-mist">
      <ul class="contact-list">
        <li><p class="k">Call</p><a href="tel:${CONFIG.phone}">${CONFIG.phoneDisplay}</a></li>
        <li><p class="k">WhatsApp</p><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">+91 98330 10000</a></li>
        <li><p class="k">Email</p><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>
        <li><p class="k">Office</p><p>6, Green Meadows, St. Joseph Church, near Holy Cross Convent School, Sheetal Nagar, Mira Road East 401107</p>
          <a class="text-link" style="font-size:1rem" href="${CONFIG.directions}" target="_blank" rel="noopener">Get directions</a></li>
        <li><p class="k">Hours</p>${hoursTable()}</li>
        <li><p class="k">Follow us</p>
          <div class="socials" style="margin-top:.5rem">${socialIcons()}</div>
        </li>
      </ul>
    </div>
  </section>
  <section class="wrap" style="padding-bottom: clamp(3rem,6vw,5rem)">
    <iframe class="map-frame" style="height:380px" src="${CONFIG.mapsEmbed}" title="Map showing the Shine Properties office in Sheetal Nagar, Mira Road East" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  </section>`;

function initContact() {
  const form = $("#contact-form");
  const getMsg = () => {
    const d = Object.fromEntries(new FormData(form));
    return `Hi Shine Properties, I'm ${d.name.trim()} (${d.phone.trim()}). I want to ${d.need.toLowerCase()}${d.bhk ? `, ${d.bhk}` : ""}.${d.msg.trim() ? "\n\n" + d.msg.trim() : ""}`;
  };
  const validate = () => {
    let ok = true;
    const name = $("#c-name"), phone = $("#c-phone");
    const nameOk = name.value.trim().length > 1;
    const digits = phone.value.replace(/\D/g, "").replace(/^(91|0)/, "");
    const phoneOk = /^[6-9]\d{9}$/.test(digits);
    [[name, nameOk], [phone, phoneOk]].forEach(([el, valid]) => {
      el.closest(".field").classList.toggle("invalid", !valid);
      el.setAttribute("aria-invalid", !valid);
      el.setAttribute("aria-describedby", `${el.id}-err`);
      if (!valid && ok) { el.focus(); ok = false; }
    });
    return ok;
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    window.open(waLink(getMsg()), "_blank", "noopener");
    toast("WhatsApp opened with your message");
  });
  $("#c-email").addEventListener("click", () => {
    if (!validate()) return;
    const d = Object.fromEntries(new FormData(form));
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Enquiry: ${d.need}`)}&body=${encodeURIComponent(getMsg())}`;
  });
  form.addEventListener("input", (e) => {
    const f = e.target.closest(".field");
    if (f?.classList.contains("invalid")) f.classList.remove("invalid");
  });
}

/* ----- home finder ----- */
function initHome() {
  const finder = $("#finder");
  const state = { deal: "sale", bhk: "", budget: "", area: "" };
  budgetOptions($("#f-budget"), "sale");

  $$(".seg button", finder).forEach((b) => b.addEventListener("click", () => {
    state.deal = b.dataset.deal;
    $$(".seg button", finder).forEach((x) => x.setAttribute("aria-pressed", x === b));
    state.budget = "";
    budgetOptions($("#f-budget"), state.deal);
  }));
  $$(".chip", finder).forEach((c) => c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") !== "true";
    $$(".chip", finder).forEach((x) => x.setAttribute("aria-pressed", "false"));
    c.setAttribute("aria-pressed", on);
    state.bhk = on ? c.dataset.bhk : "";
  }));
  $("#f-budget").addEventListener("change", (e) => (state.budget = e.target.value));
  $("#f-area").addEventListener("change", (e) => (state.area = e.target.value));

  finder.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    Object.entries(state).forEach(([k, v]) => v && p.set(k, v));
    location.hash = `#/properties?${p}`;
  });
  $("#finder-wa").addEventListener("click", () => window.open(waLink(requirementText(state)), "_blank", "noopener"));
}

function initDetail() {
  $$(".thumbs button").forEach((b) => b.addEventListener("click", () => {
    const main = $("#g-main");
    if (main) { main.src = IMG(b.dataset.photo, 1400); main.alt = main.alt.replace(/photo \d+/, `photo ${b.dataset.i}`); }
    $$(".thumbs button").forEach((x) => x.setAttribute("aria-current", x === b));
  }));
  const sb = $("[data-save-detail]");
  sb?.addEventListener("click", () => {
    const on = toggleSaved(sb.dataset.saveDetail);
    sb.setAttribute("aria-pressed", on);
    sb.textContent = on ? "Saved to shortlist" : "Save to shortlist";
  });
}

views.notfound = () => `
  <section class="section">
    <div class="wrap empty">
      <h2>This page isn't here</h2>
      <p>The flat may have been sold or rented, or the link is incomplete. Browse what is available now.</p>
      <div class="btn-row"><a class="btn btn-ink" href="#/properties">See properties</a><a class="btn btn-line" href="#/">Go to home</a></div>
    </div>
  </section>`;

/* ---------------- router ---------------- */
const TITLES = {
  home: "Shine Properties · Real estate in Mira Road East",
  properties: "Flats for sale and rent in Mira Road · Shine Properties",
  services: "Services · Shine Properties",
  about: "About us · Shine Properties",
  contact: "Contact · Shine Properties"
};
let currentCleanup = null;
let firstLoad = true;

function route() {
  const raw = location.hash.replace(/^#\/?/, "");
  if (raw === "top") { window.scrollTo({ top: 0 }); return; }
  const [path, qs = ""] = raw.split("?");
  const [name = "", param] = path.split("/");
  const q = new URLSearchParams(qs);
  const key = name === "" ? "home" : name;

  if (currentCleanup) { currentCleanup(); currentCleanup = null; }

  const view = views[key] || views.notfound;
  app.innerHTML = view(q, param);

  if (key === "property") {
    const l = LISTINGS.find((x) => x.id === param);
    document.title = l ? `${l.title} · Shine Properties` : "Not found · Shine Properties";
  } else {
    document.title = TITLES[key] || "Not found · Shine Properties";
  }

  const navKey = key === "property" ? "properties" : key;
  $$(".main-nav a").forEach((a) => {
    if (a.dataset.route === navKey) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  closeMenu();

  if (key === "home") initHome();
  if (key === "properties") initProperties(q);
  if (key === "contact") initContact();
  if (key === "property") initDetail();

  if (key === "services" && q.get("s")) {
    const el = $(`#svc-${q.get("s")}`);
    if (el) { el.scrollIntoView({ block: "start" }); }
  } else if (!firstLoad) {
    window.scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
    app.focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
  }
  firstLoad = false;
}

/* save buttons on cards (delegated) */
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-save]");
  if (!btn) return;
  e.preventDefault();
  const on = toggleSaved(btn.dataset.save);
  $$(`[data-save="${btn.dataset.save}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
  document.dispatchEvent(new CustomEvent("shortlist-change"));
});

/* mobile menu */
const menuBtn = $("#menu-toggle");
const nav = $("#main-nav");
function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
menuBtn.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
document.addEventListener("click", (e) => {
  if (nav.classList.contains("open") && !e.target.closest("#main-nav, #menu-toggle")) closeMenu();
});

/* header border on scroll */
const header = $(".site-header");
window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 8), { passive: true });

renderSocials();

/* footer bits */
$("#year").textContent = new Date().getFullYear();
if (CONFIG.rera) { const r = $("#rera-line"); r.textContent = `MahaRERA Agent Reg. No. ${CONFIG.rera}`; r.hidden = false; }
$(".to-top").addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });

window.addEventListener("hashchange", route);
route();
