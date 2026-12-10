# Shine Properties — website + admin panel

Next.js 16 site for Shine Properties, Mira Road East. Built for speed and Google ranking, with an admin panel at `/admin` that controls everything on the site.

- **Public site:** Home (new projects only, 4 per row), New Properties, Resale, Rent, All properties, property pages, Blog, About, Services, Contact, Shortlist
- **On every page:** top scrolling banner, welcome popup, builder-partners strip, WhatsApp button, mobile Call/WhatsApp bar
- **Admin:** properties, blog, top banner, popup, builder partners, reviews, enquiries (leads), contact & settings

---

## 1. Try it on your computer (demo mode)

Needs Node.js 20 or newer.

```bash
cd website
npm install
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the admin panel.

With no database keys, the site runs in **demo mode**: 24 sample listings (14 with sample photos), sample reviews and three starter guides. The admin panel works fully: changes are saved to `.demo-db.json` and uploaded photos to `.demo-uploads/` on your computer, and they show on the website straight away. Delete those two to start fresh, or use **Reset demo data** in the admin. Demo editing only works on your own computer or home network, never on a public host.

> After pulling a new version, run `npm install` again before `npm run dev`.

---

## 2. Go live (about 30 minutes)

### Step A — Supabase (database + admin login, free)

1. Create a project at https://supabase.com (region: **Mumbai**, for speed in India).
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
3. **Authentication → Users → Add user** → enter the client's email and a strong password. Tick "Auto confirm".
4. Back in **SQL Editor**, make that user an admin:
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'client@example.com';
   ```
5. **Authentication → Sign In / Providers → Email** → turn **off** "Allow new users to sign up". (Only admins you add can log in.)
6. **Project Settings → API** → copy the **Project URL** and the **anon public** key.

### Step B — ImageKit (photo storage + compression, free)

1. Sign up at https://imagekit.io.
2. **Developer options** → copy the **URL endpoint**, **public key** and **private key**.

Photos are compressed in the browser before upload (a 6 MB phone photo becomes about 300–600 KB), then ImageKit serves each visitor the right size in AVIF/WebP automatically.

### Step C — Environment variables

Copy `.env.example` to `.env.local` for local testing, and add the same values on your host:

| Variable | Where it comes from |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://shineproperties.in` (your domain, no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → anon public key |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | ImageKit → URL endpoint |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | ImageKit → public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit → private key (**never** share this one) |

### Step D — Deploy on Render

1. Push this repo to GitHub.
2. Render → **New → Blueprint** → pick the repo. It reads `render.yaml` (root directory `website`, Starter plan, health check).
   Or **New → Web Service** with: Root directory `website` · Build `npm ci && npm run build` · Start `npm start` · Instance **Starter**.
3. Add the environment variables from Step C.
4. **Settings → Custom domains** → add `shineproperties.in` and `www.shineproperties.in`, then add the DNS records Render shows at your domain registrar.

### Step E — After launch

- Log in at `https://shineproperties.in/admin`, open **Blog posts** and click **Add 3 starter guides**.
- Add real properties, real Google reviews and builder partners.
- **Google Search Console** → add the domain → submit `https://shineproperties.in/sitemap.xml`.
- Put the website link on the **Google Business Profile**.

---

## 3. Hosting: what to choose

| Option | Cost | Verdict |
| --- | --- | --- |
| **Render Starter** | $7/month | **Recommended.** Always on, no cold starts, enough for this site. |
| Render Free | $0 | Not for a client site: sleeps after 15 minutes idle, so the first visitor waits for it to wake up. |
| Vercel Hobby | $0 | Fast, but the free plan is for non-commercial use only. A business site needs Vercel Pro. |
| Netlify Free | $0 | Allows commercial use; good free fallback. Monthly credit limit, and the site pauses if it runs out. |

Supabase Free (500 MB database) and ImageKit Free (20 GB bandwidth/month) are plenty for 70 properties and normal traffic. Supabase pauses a free project after a week with no activity; the hourly page refresh and the GitHub keep-alive workflow (`.github/workflows/supabase-keepalive.yml` in the repo root) prevent that.

Optional, free: put the domain on **Cloudflare** (DNS proxy on) for a global CDN and extra caching in front of Render.

---

## 4. Why it's fast

- **Pre-built pages.** Home, property and blog pages are generated ahead of time and cached (ISR). Most visits never touch the database.
- **One query, indexed in memory.** All published properties are loaded once per cache cycle into an in-memory catalog (`lib/catalog.ts`):
  hash map for O(1) property lookup, an inverted index with binary-search prefix matching for search, a price-sorted index with binary search for budget filters, and bitmask intersection for combined filters. Filtering and pagination cost microseconds.
- **Instant updates.** When the admin saves, the panel calls `/api/revalidate`, which refreshes only the affected data (properties, blog, settings…) within seconds.
- **Images:** right size per screen (`srcset`), AVIF/WebP from ImageKit, lazy-loaded below the fold, compressed before upload. The server never resizes images, so a $7 instance stays fast.
- **Light JavaScript:** pages are server-rendered; the admin's code is never sent to visitors.
- **Font:** the brand font is self-hosted, trimmed to the characters the site uses (36 KB), preloaded, and never re-paints text on slow connections.
- **CSS inlined** in the page, so the first paint needs no extra request. Marquees and sticky elements are pure CSS.
- **No layout shift:** fixed image ratios, reserved space for live elements, and every listing page shares the same header height.

Measured on a test build (Lighthouse 12): **desktop 100 performance, 100 accessibility, 100 SEO** on the home, listing and property pages. On Lighthouse's simulated slow phone, performance is 92–97 (the standard React/Next.js scripts on a throttled 4G connection); real first paint was about 0.2 s. Server responses are 4–70 ms per page.

## 5. SEO built in

Unique title, description and canonical link on every page · Open Graph / WhatsApp share previews · JSON-LD structured data (RealEstateAgent with hours and address, RealEstateListing per property, BlogPosting, BreadcrumbList, FAQPage, ItemList) · automatic `sitemap.xml` with images · `robots.txt` hiding admin · filtered list pages marked `noindex` to avoid duplicate content · clean URLs like `/property/aurum-heights-mira-road-east` · semantic HTML and alt text · custom Google title/description fields per property and post.

## 6. Editing text that lives in code

| What | File |
| --- | --- |
| Services, "Why us", steps, FAQs | `lib/content.ts` |
| Design tokens: colours, radius, width | `app/globals.css` (`:root`) |
| Listing page headings & SEO text | `components/site/Listing.tsx` |
| Default banner/popup/contact (first run only) | `lib/demo-data.ts` → `DEFAULT_SETTINGS` |

## 7. Before launch — please confirm

- The builder names in the demo partners strip are placeholders; add the client's actual partners in the admin.
- Reviews must be real ones copied from Google. Demo reviews are labelled "Sample".
- Add the MahaRERA agent registration number in **Contact & settings**.
- The old quotation calculator is kept at `/quote-calculator.html`.
