# Shine Properties website

Website for **Shine Properties** (Shine Property Mgt. Services Pvt. Ltd.), a real estate office in Sheetal Nagar, Mira Road East, Mumbai.

It is a single-page app in plain HTML, CSS and JavaScript. There is no build step: open `index.html` in a browser, or host the folder on any static host (GitHub Pages, Netlify, Vercel, cPanel).

## Pages

- **Home:** requirement finder (buy, rent or new project, size, budget, area), featured homes, services, buying process, areas covered, Google rating, office hours with a live open/closed status, and a map
- **Properties:** filters, sorting, and a shortlist that can be sent on WhatsApp
- **Property detail:** gallery, specs, WhatsApp enquiry with the flat named, and a document checklist
- **Services, About, Contact:** the contact form opens WhatsApp or email with the enquiry filled in

Phone, WhatsApp, email and social links appear in the top strip, the footer and the Contact page. Desktop has a floating WhatsApp button, and mobile has a Call / WhatsApp bar.

## Editing content

Everything editable is at the top of `app.js`:

| What | Where |
| --- | --- |
| Phone, WhatsApp, email, map, review links, hours | `CONFIG` |
| Instagram, Facebook, YouTube, X | `CONFIG.socials` |
| MahaRERA agent registration number (shown in the footer) | `CONFIG.rera` |
| Properties | `LISTINGS` |

> The properties in `LISTINGS` are **placeholders**. Replace them with real listings and photos before going live.

## Brand files (`brand/`)

| File | Use |
| --- | --- |
| `logo-horizontal.svg / .png` | Main logo on light backgrounds |
| `logo-horizontal-white.svg / .png` | Logo on dark backgrounds |
| `logo-stacked.svg / .png` | Square-ish spaces: signboards, letterheads |
| `logo-icon.svg / .png` | App icon, favicon, WhatsApp display picture |
| `facebook-profile.png` | Facebook / Instagram profile picture (circle-safe, 1080 × 1080) |
| `facebook-cover.jpg / .png / .svg` | Facebook cover, 1640 × 720, key content kept in the centre for mobile cropping |

Brand colours: ink green `#16302A`, mangrove `#2E5246`, sun yellow `#EDB43C`, paper `#F5F6F1`. Typeface: Schibsted Grotesk.
