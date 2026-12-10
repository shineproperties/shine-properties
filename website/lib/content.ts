export const SERVICES = [
  { key: "project", icon: "building", name: "New projects", line: "Under-construction and ready-possession projects, compared on carpet area, payment plan and MahaRERA details.",
    detail: ["Comparison of projects by carpet area, not saleable area", "MahaRERA registration and possession dates checked", "Payment plans and offers explained in plain numbers", "Visits to sample flats and the site", "Booking and builder paperwork"] },
  { key: "resale", icon: "home", name: "Resale flats", line: "Ready homes across Mira Road, with title and society papers checked before you pay a token.",
    detail: ["Shortlists matched to your budget, size and preferred lanes", "Site visits at times that suit you, including Sundays", "Title, society NOC and share certificate checked before token", "Price negotiation with the seller", "Agreement, stamp duty, registration and society transfer"] },
  { key: "rent", icon: "key", name: "Rentals", line: "Flats for families and working professionals, with the leave and licence and police verification handled.",
    detail: ["Flats for families, couples and working professionals", "Owner and tenant meetings at our office", "Leave and licence agreement registered online", "Police verification of tenants", "Help with renewal when the term ends"] },
  { key: "loans", icon: "loan", name: "Home loans", line: "Help with eligibility, documents and bank tie-ups so your loan is sanctioned before the agreement.",
    detail: ["Loan eligibility worked out before you start visiting", "Document checklist for salaried and self-employed buyers", "Applications with banks and housing finance companies", "Coordination with the bank for valuation and disbursal"] },
  { key: "interiors", icon: "sofa", name: "Interior design", line: "Fit-outs for newly bought flats: modular kitchens, wardrobes, false ceilings and full turnkey work.",
    detail: ["Modular kitchens and wardrobes", "False ceilings, lighting and electrical work", "Painting, flooring and bathroom upgrades", "Turnkey fit-outs for newly bought flats"] },
  { key: "manage", icon: "users", name: "Property management", line: "For owners living away: tenant search, rent follow-up, renewals and upkeep of your flat.",
    detail: ["Tenant search and verification", "Rent follow-up and renewals", "Repairs and upkeep coordinated on your behalf", "Useful for owners working outside Mumbai or abroad"] },
] as const;

export const FEATURES = [
  { icon: "shield", title: "Papers before promises", text: "Title, approvals and MahaRERA details are checked before you pay a token — not after." },
  { icon: "ruler", title: "Carpet area, always", text: "We compare homes on usable carpet area, so you know exactly what you're paying for." },
  { icon: "rupee", title: "All-inclusive pricing", text: "Stamp duty, registration and society charges shown upfront. No surprises at signing." },
  { icon: "pin", title: "Local for real", text: "One office in Sheetal Nagar. We know the societies, builders and lanes of Mira Road." },
] as const;

export const STEPS = [
  { title: "Tell us your requirement", text: "Budget, size, area and when you need to move. A call or WhatsApp message is enough." },
  { title: "Shortlist and visit", text: "We send a short list, not fifty links, and take you to the homes on a day that suits you." },
  { title: "Papers and home loan", text: "Title, NOC, carpet area and charges are verified, and we help get your loan sanctioned." },
  { title: "Agreement and keys", text: "Registration, stamp duty and society transfer are done with you, step by step." },
] as const;

export const FAQS = [
  { q: "Which areas of Mira Road do you cover?", a: "We work across Mira Road East — Sheetal Nagar, Shanti Nagar, Poonam Sagar, Hatkesh, Kanakia, Beverly Park, Pleasant Park, Naya Nagar, Silver Park and Kashimira — and nearby Bhayandar on request." },
  { q: "How does your brokerage work?", a: "Our fee depends on the type of deal — new project, resale or rental. We explain it clearly before any site visit, so there are no surprises later." },
  { q: "Can you help with a home loan?", a: "Yes. We work out your eligibility first, prepare the document checklist and coordinate with banks and housing finance companies until disbursal." },
  { q: "How do I check if a new project is MahaRERA registered?", a: "Every new project we list shows its MahaRERA registration number. You can verify it on the MahaRERA website, and we walk you through the approved plan and possession date." },
  { q: "Are site visits available on Sundays?", a: "Yes. Our office is open Tuesday to Sunday, 10 AM to 8 PM, and Sunday site visits are our most popular slots. Book on WhatsApp." },
] as const;
