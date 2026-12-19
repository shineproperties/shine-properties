"use client";
import { Area, Box, Lines, Loading, SaveBar, Select, SingleImage, Switch, Text, useSettingsEditor } from "@/components/admin/ui";
import type { HeroSlide, PromoPoint, Settings } from "@/lib/types";
import { Dropdown } from "@/components/ui/Dropdown";

const ICONS = [["rupee", "Rupee"], ["shield", "Shield"], ["key", "Key"], ["loan", "Loan"], ["doc", "Document"], ["building", "Building"], ["home", "Home"], ["users", "People"], ["star", "Star"], ["clock", "Clock"]] as const;

function PromoRows({ list, data, update, bigLabel, tagLabel }: {
  list: "points" | "stats";
  data: Settings;
  update: (fn: (d: Settings) => Settings) => void;
  bigLabel: string;
  tagLabel: string;
}) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const pt: PromoPoint = data.promo[list]?.[i] || { icon: "key", title: "", text: "" };
        const setPt = (patch: Partial<PromoPoint>) => update((d) => {
          const pts = [0, 1, 2, 3, 4].map((j) => d.promo[list]?.[j] || { icon: "key" as const, title: "", text: "" });
          pts[i] = { ...pts[i], ...patch };
          return { ...d, promo: { ...d.promo, [list]: pts } };
        });
        return (
          <div key={i} className="g2">
            <Text label={`${bigLabel} ${i + 1}`} hint="leave empty to hide" max={16} value={pt.title} onChange={(v) => setPt({ title: v })} />
            <Text label={tagLabel} max={24} value={pt.text} onChange={(v) => setPt({ text: v })} />
            <Select label="Icon" value={pt.icon} onChange={(v) => setPt({ icon: v as PromoPoint["icon"] })} options={[...ICONS]} />
          </div>
        );
      })}
    </>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HOURS = Array.from({ length: 24 }, (_, h) => [String(h), `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`] as const);
const HOUR_OPTS = HOURS;

export default function SettingsAdmin() {
  const { data, update, save, saving, dirty } = useSettingsEditor();
  if (!data) return <div className="adm-body"><Loading rows={4} /></div>;
  const set = <K extends keyof Settings>(k: K, patch: Partial<Settings[K]>) =>
    update((d) => ({ ...d, [k]: Array.isArray(d[k]) ? patch : { ...(d[k] as object), ...patch } }));
  const c = data.contact;

  return (
    <>
      <div className="adm-body">
        <Box title="Company logo" help={<>Shown in the header, footer and on property pages. A transparent PNG or WebP, about 400 pixels wide, looks best. The name “Shine Properties” is written next to it.</>}>
          <div className="stack">
            <SingleImage label="Logo" value={data.brand.logo} onChange={(v) => update((d) => ({ ...d, brand: { ...d.brand, logo: v } }))} folder="site" />
            <Switch checked={data.brand.showName} onChange={(v) => update((d) => ({ ...d, brand: { ...d.brand, showName: v } }))} label="Show the name “Shine Properties” next to the logo" />
            <p className="help">Turn this off if the name is already part of the logo image.</p>
          </div>
        </Box>

        <Box title="Contact details" help={<>Used everywhere on the website: header, footer, WhatsApp buttons and every property enquiry.</>}>
          <div className="g2">
            <Text label="Phone (for calls)" hint="with +91, used for the call button" value={c.phone} onChange={(v) => set("contact", { phone: v })} placeholder="+919833010000" />
            <Text label="Phone as shown" value={c.phoneDisplay} onChange={(v) => set("contact", { phoneDisplay: v })} placeholder="098330 10000" />
            <Text label="WhatsApp number" hint="91 then the 10-digit number" value={c.whatsapp} onChange={(v) => set("contact", { whatsapp: v.replace(/\D/g, "") })} placeholder="919833010000" />
            <Text label="Email" value={c.email} onChange={(v) => set("contact", { email: v })} />
            <Area className="span-all" label="Office address" rows={2} value={c.address} onChange={(v) => set("contact", { address: v })} />
            <Text label="Google Maps embed link" value={c.mapsEmbed} onChange={(v) => set("contact", { mapsEmbed: v })} />
            <Text label="Directions link" value={c.directions} onChange={(v) => set("contact", { directions: v })} />
            <Text label="Google reviews link" value={c.reviewsUrl} onChange={(v) => set("contact", { reviewsUrl: v })} />
            <Text label="'Write a review' link" value={c.writeReviewUrl} onChange={(v) => set("contact", { writeReviewUrl: v })} />
            <Text label="Requirements form link" hint="your CRM form, shown on the contact page" value={c.requirementsForm} onChange={(v) => set("contact", { requirementsForm: v.trim() })} placeholder="https://crm.shineproperties.in/f/..." />
            <Text label="MahaRERA agent registration no." hint="shown in the footer" value={data.rera} onChange={(v) => update((d) => ({ ...d, rera: v }))} />
          </div>
        </Box>

        <Box title="Google rating">
          <div className="g2">
            <Text label="Rating" value={data.rating.value} onChange={(v) => set("rating", { value: v })} placeholder="4.8" />
            <Text label="Number of reviews" hint="optional — only if accurate" value={data.rating.count} onChange={(v) => set("rating", { count: v })} placeholder="120" />
          </div>
        </Box>

        <Box title="Office hours">
          <div className="rows">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const h = data.hours[String(d)];
              const setH = (v: [number, number] | null) => update((x) => ({ ...x, hours: { ...x.hours, [String(d)]: v } }));
              return (
                <div key={d} style={{ display: "flex", gap: ".8rem", alignItems: "center", flexWrap: "wrap" }}>
                  <b style={{ width: 110, flex: "none" }}>{DAYS[d]}</b>
                  <label className="switch"><input type="checkbox" checked={!!h} onChange={(e) => setH(e.target.checked ? [10, 20] : null)} /> {h ? "Open" : "Closed"}</label>
                  {h && <>
                    <Dropdown variant="admin-sm" label={`${DAYS[d]} opening time`} value={String(h[0])} onChange={(v) => setH([Number(v), h[1]])} options={HOUR_OPTS} />
                    <span>to</span>
                    <Dropdown variant="admin-sm" label={`${DAYS[d]} closing time`} value={String(h[1])} onChange={(v) => setH([h[0], Number(v)])} options={HOUR_OPTS} />
                  </>}
                </div>
              );
            })}
          </div>
        </Box>

        <Box title="Home page banners" help={<>Up to 5 banners at the top of the home page. They change every 5 seconds; the search box stays in place. A banner without a photo is skipped. Use wide landscape photos, at least 1920 pixels across.</>}>
          <div className="stack">
            <b>Banner 1</b>
            <div className="g2">
              <Text label="Headline" max={70} value={data.hero.title} onChange={(v) => set("hero", { title: v })} />
              <Area className="span-all" label="Text under the headline" rows={2} max={200} value={data.hero.subtitle} onChange={(v) => set("hero", { subtitle: v })} />
              <SingleImage label="Photo" value={data.hero.image} onChange={(v) => set("hero", { image: v })} folder="site" />
            </div>
            {[0, 1, 2, 3].map((i) => {
              const sl: HeroSlide = data.hero.slides?.[i] || { image: "", title: "", subtitle: "" };
              const setSl = (patch: Partial<HeroSlide>) => update((d) => {
                const list = [0, 1, 2, 3].map((j) => d.hero.slides?.[j] || { image: "", title: "", subtitle: "" });
                list[i] = { ...list[i], ...patch };
                return { ...d, hero: { ...d.hero, slides: list } };
              });
              return (
                <div key={i} className="stack">
                  <b>Banner {i + 2}</b>
                  <div className="g2">
                    <Text label="Headline" hint="empty = same as banner 1" max={70} value={sl.title} onChange={(v) => setSl({ title: v })} />
                    <Area className="span-all" label="Text under the headline" rows={2} max={200} value={sl.subtitle} onChange={(v) => setSl({ subtitle: v })} />
                    <SingleImage label="Photo" value={sl.image} onChange={(v) => setSl({ image: v })} folder="site" />
                  </div>
                </div>
              );
            })}
          </div>
        </Box>

        <Box title="About page: founder profile" help={<>Shown on the About page once a name and a write-up are filled in. Leave a blank line between paragraphs.</>}>
          <div className="g2">
            <Text label="Name" max={60} value={data.about.name} onChange={(v) => set("about", { name: v })} />
            <Text label="Role" max={60} value={data.about.role} onChange={(v) => set("about", { role: v })} placeholder="Founder, Shine Properties" />
            <Area className="span-all" label="Write-up" rows={7} max={2000} value={data.about.bio} onChange={(v) => set("about", { bio: v })} />
            <SingleImage label="Photo (portrait)" value={data.about.photo} onChange={(v) => set("about", { photo: v })} folder="site" />
          </div>
        </Box>

        <Box title="Google Analytics and Search Console" help={<>Visitor numbers come from Google Analytics. Search Console tells Google you own the site, so it can show it in search. Set these up after the domain is connected.</>}>
          <div className="g2">
            <Text label="Google Analytics measurement ID" hint="starts with G-" value={data.analytics.gaId} onChange={(v) => set("analytics", { gaId: v.trim() })} placeholder="G-XXXXXXXXXX" />
            <Text label="Search Console verification code" hint="paste the HTML tag or just the code" value={data.analytics.searchConsole} onChange={(v) => set("analytics", { searchConsole: v.trim() })} />
          </div>
        </Box>


        <Box title="New project banner" help={<>The box under the enquiry buttons on every new-project page. Two panels that swap every 5 seconds. Only write promises you actually keep.</>}>
          <div className="stack">
            <Switch checked={data.promo.enabled} onChange={(v) => set("promo", { enabled: v })} label={data.promo.enabled ? "Banner is on" : "Banner is off"} />
            <Text label="Heading" hint="put *stars* around one word to highlight it" max={60} value={data.promo.title} onChange={(v) => set("promo", { title: v })} />
            <b>Panel 1: promises</b>
            <PromoRows list="points" data={data} update={update} bigLabel="Big word" tagLabel="Yellow tag" />
            <b>Panel 2: numbers</b>
            <p className="help">Swaps in every 5 seconds. Use real numbers only, for example "10+ / Years experience". Leave all empty to show only panel 1.</p>
            <PromoRows list="stats" data={data} update={update} bigLabel="Number" tagLabel="White tag" />
          </div>
        </Box>

        <Box title="Areas" help={<>Shown in search filters, the "Areas we cover" section and the property form.</>}>
          <Lines label="Localities" value={data.localities} onChange={(v) => update((d) => ({ ...d, localities: v }))} />
        </Box>

        <Box title="Social media">
          <div className="g2">
            {(["ig", "fb", "yt", "x", "in"] as const).map((k) => {
              const names = { ig: "Instagram", fb: "Facebook", yt: "YouTube", x: "X (Twitter)", in: "LinkedIn" };
              const cur = data.socials.find((x) => x.key === k);
              return (
                <Text key={k} label={names[k]} hint="leave empty to hide" value={cur?.url || ""} onChange={(v) => update((d) => {
                  const rest = d.socials.filter((x) => x.key !== k);
                  return { ...d, socials: v ? [...rest, { key: k, name: names[k], url: v }] : rest };
                })} />
              );
            })}
          </div>
        </Box>
      </div>
      <SaveBar onSave={save} saving={saving} dirty={dirty} />
    </>
  );
}
