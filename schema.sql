-- ============================================================
-- Good Heritage Academy Rwanda — Supabase Database Schema
-- ============================================================
-- HOW TO USE:
-- 1. Go to your Supabase project → SQL Editor → New Query
-- 2. Paste this entire file and click "Run"
-- 3. Then go to Authentication → Users → Add User to create
--    your single admin login (email + password)
-- ============================================================

-- Make sure UUID generation is available
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. ANNOUNCEMENTS
-- ------------------------------------------------------------
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table announcements enable row level security;

-- Public (anonymous) visitors can only read PUBLISHED announcements
create policy "Public can read published announcements"
  on announcements for select
  to anon
  using (published = true);

-- Logged-in admin can do everything
create policy "Admin full access to announcements"
  on announcements for all
  to authenticated
  using (true)
  with check (true);

-- ------------------------------------------------------------
-- 2. ADMISSION REGISTRATIONS (from the Admissions form)
-- ------------------------------------------------------------
create table if not exists admission_registrations (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null,
  phone text not null,
  email text,
  child_name text not null,
  child_age int,
  level text,
  message text,
  status text not null default 'new', -- new | contacted | enrolled
  created_at timestamptz not null default now()
);

alter table admission_registrations enable row level security;

-- Anyone (anonymous website visitor) can SUBMIT a registration
create policy "Public can submit admission registration"
  on admission_registrations for insert
  to anon
  with check (true);

-- Only the logged-in admin can read/update/delete registrations
create policy "Admin full access to registrations"
  on admission_registrations for all
  to authenticated
  using (true)
  with check (true);

-- ------------------------------------------------------------
-- 3. CONTACT MESSAGES (from the Contact page form)
-- ------------------------------------------------------------
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new', -- new | contacted
  created_at timestamptz not null default now()
);

alter table contact_messages enable row level security;

create policy "Public can submit contact message"
  on contact_messages for insert
  to anon
  with check (true);

create policy "Admin full access to contact messages"
  on contact_messages for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- DONE. Next steps:
-- 1. Authentication → Providers → make sure "Email" is enabled
-- 2. Authentication → Users → Add User → create the admin login
--    (this is the ONLY account that can access admin.html)
-- 3. Settings → API → copy your Project URL + anon public key
--    into assets/supabase-config.js in the website files
-- ============================================================
