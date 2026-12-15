-- =====================================================================
-- Shine Properties — Supabase schema
-- Run this whole file once in Supabase → SQL Editor → New query → Run.
-- Safe to re-run: it uses IF NOT EXISTS / OR REPLACE where possible.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Admins ----------
-- After creating your login in Authentication → Users, add yourself:
--   insert into admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- updated_at helper
create or replace function touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- Properties ----------
create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('new','resale','rent')),
  status text not null default 'draft' check (status in ('draft','published','sold')),
  featured boolean not null default false,
  sort_order int not null default 0,
  price bigint,
  price_max bigint,
  price_label text,
  deposit bigint,
  bhk_min smallint,
  bhk_max smallint,
  configurations text,
  carpet_min int,
  carpet_max int,
  locality text not null default 'Mira Road East',
  address text,
  builder text,
  possession text,
  rera text,
  furnishing text,
  floor text,
  age text,
  parking text,
  facing text,
  description text not null default '',
  highlights text[] not null default '{}',
  amenities text[] not null default '{}',
  images jsonb not null default '[]',
  map_url text,
  seo_title text,
  seo_description text,
  -- Optional page sections (price list, floor plans, FAQs…). Empty = section hidden.
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table properties add column if not exists details jsonb not null default '{}'::jsonb;
-- Indexes match the queries the site and admin actually run.
create index if not exists properties_status_cat_idx on properties (status, category, sort_order);
create index if not exists properties_status_price_idx on properties (status, price);
create index if not exists properties_updated_idx on properties (updated_at desc);
drop trigger if exists properties_touch on properties;
create trigger properties_touch before update on properties for each row execute function touch_updated_at();

-- ---------- Blog ----------
create table if not exists blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  cover_url text,
  tags text[] not null default '{}',
  author text not null default 'Shine Properties',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_status_date_idx on blog_posts (status, published_at desc);
drop trigger if exists blog_touch on blog_posts;
create trigger blog_touch before update on blog_posts for each row execute function touch_updated_at();

-- ---------- Reviews ----------
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  text text not null,
  source text not null default 'Google',
  review_date date,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists reviews_pub_idx on reviews (published, sort_order);

-- ---------- Builder partners ----------
create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Site settings (one row: marquee, popup, contact, hours…) ----------
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into site_settings (id, data) values (1, '{}') on conflict (id) do nothing;

-- ---------- Enquiries (leads from the popup, contact form, property pages) ----------
create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 6 and 20),
  interest text check (char_length(interest) <= 200),
  message text check (char_length(message) <= 1000),
  source text not null default 'website' check (char_length(source) <= 40),
  property_slug text check (char_length(property_slug) <= 120),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
create index if not exists enquiries_created_idx on enquiries (created_at desc);

-- =====================================================================
-- Row Level Security: the public can READ published content and SUBMIT
-- enquiries. Only users in `admins` can change anything.
-- =====================================================================
alter table admins enable row level security;
alter table properties enable row level security;
alter table blog_posts enable row level security;
alter table reviews enable row level security;
alter table partners enable row level security;
alter table site_settings enable row level security;
alter table enquiries enable row level security;

drop policy if exists "admins read self" on admins;
create policy "admins read self" on admins for select using (user_id = auth.uid());

drop policy if exists "public read published properties" on properties;
create policy "public read published properties" on properties for select using (status = 'published' or is_admin());
drop policy if exists "admin write properties" on properties;
create policy "admin write properties" on properties for all using (is_admin()) with check (is_admin());

drop policy if exists "public read published posts" on blog_posts;
create policy "public read published posts" on blog_posts for select using (status = 'published' or is_admin());
drop policy if exists "admin write posts" on blog_posts;
create policy "admin write posts" on blog_posts for all using (is_admin()) with check (is_admin());

drop policy if exists "public read reviews" on reviews;
create policy "public read reviews" on reviews for select using (published or is_admin());
drop policy if exists "admin write reviews" on reviews;
create policy "admin write reviews" on reviews for all using (is_admin()) with check (is_admin());

drop policy if exists "public read partners" on partners;
create policy "public read partners" on partners for select using (published or is_admin());
drop policy if exists "admin write partners" on partners;
create policy "admin write partners" on partners for all using (is_admin()) with check (is_admin());

drop policy if exists "public read settings" on site_settings;
create policy "public read settings" on site_settings for select using (true);
drop policy if exists "admin write settings" on site_settings;
create policy "admin write settings" on site_settings for all using (is_admin()) with check (is_admin());

drop policy if exists "anyone can submit enquiry" on enquiries;
create policy "anyone can submit enquiry" on enquiries for insert with check (status = 'new');
drop policy if exists "admin manage enquiries" on enquiries;
create policy "admin manage enquiries" on enquiries for all using (is_admin()) with check (is_admin());

-- ---------- Starter content (safe to re-run) ----------
-- Builder partners with the logos shipped in public/partners.
insert into partners (name, logo_url, sort_order)
select v.name, v.logo, v.ord from (values
  ('Mayfair', '/partners/mayfair.webp', 0),
  ('Vihang', '/partners/vihang.webp', 1),
  ('Sunteck', '/partners/sunteck.webp', 2),
  ('MICL', '/partners/micl.webp', 3),
  ('JP Infra', '/partners/jpinfra.webp', 4),
  ('Srishti Namaah', '/partners/srishti-namaah.webp', 5)
) as v(name, logo, ord)
where not exists (select 1 from partners);


-- ---------- Data API access ----------
-- Row Level Security above decides what each visitor can do; these grants let the
-- website reach the tables at all. Visitors (anon) can only read and send enquiries;
-- signed-in users go through the admin checks in the policies.
grant usage on schema public to anon, authenticated;
grant select on properties, blog_posts, reviews, partners, site_settings to anon;
grant insert on enquiries to anon;
grant select, insert, update, delete on properties, blog_posts, reviews, partners, site_settings, enquiries to authenticated;
grant select on admins to authenticated;
grant execute on function is_admin() to anon, authenticated;

-- ---------- Enquiry spam guard ----------
-- The website's form is rate-limited, but the public key could also post directly to the
-- database. This stops floods there too: at most 3 enquiries per phone number in 10 minutes
-- and 200 in total per hour.
create index if not exists enquiries_phone_idx on enquiries (phone, created_at desc);
create or replace function enquiry_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from enquiries where phone = new.phone and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many enquiries from this number. Please try again later.';
  end if;
  if (select count(*) from enquiries where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'Too many enquiries right now. Please try again later.';
  end if;
  return new;
end $$;
revoke execute on function enquiry_guard() from public, anon, authenticated;
drop trigger if exists enquiries_guard on enquiries;
create trigger enquiries_guard before insert on enquiries for each row execute function enquiry_guard();
