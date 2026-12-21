-- GreenJobsBD database setup
-- How to use: Supabase dashboard > SQL Editor > New query > paste this whole file > Run.
-- It is safe to run more than once.

-- ============ LISTINGS (public can read) ============

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  employer text not null,
  category text not null check (category in (
    'renewable-energy','green-construction','rmg-sustainability',
    'esg-green-finance','climate-smart-agriculture','ngo-development')),
  job_type text,                 -- Full-time / Part-time / Internship / Contract / Volunteer
  location text,
  description text,
  apply_url text not null,       -- link to the employer's own job page
  deadline date,                 -- leave empty if "open until filled"
  source text,                   -- where you found it, e.g. Bdjobs, LinkedIn, UNDP
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  topic text,
  mode text,                     -- Online / In person / Hybrid
  cost text,                     -- Free / BDT 5,000 / ...
  description text,
  url text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.scholarships (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  level text,                    -- Bachelor's / Master's / PhD / Short course
  country text,
  funding text,                  -- Fully funded / Partial / Tuition only
  description text,
  url text not null,
  deadline date,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ FORMS (public can only add, never read) ============

create table if not exists public.signups (          -- talent pool
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null unique check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 30),
  university text check (char_length(university) <= 150),
  field_of_study text check (char_length(field_of_study) <= 150),
  graduation_year int check (graduation_year between 1980 and 2035),
  interests text[] not null default '{}',
  linkedin_url text check (char_length(linkedin_url) <= 300),
  about text check (char_length(about) <= 1000),
  consent boolean not null check (consent = true),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 200),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 200),
  organisation text check (char_length(organisation) <= 150),
  topic text check (char_length(topic) <= 60),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);

-- Faster filtering
create index if not exists jobs_category_idx on public.jobs (category);
create index if not exists jobs_deadline_idx on public.jobs (deadline);

-- ============ ROW-LEVEL SECURITY ============
-- RLS on = nobody can do anything unless a policy below allows it.
-- The website uses the public key, which is the "anon" role.
-- You (in the Supabase dashboard) bypass RLS, so you can still see and edit everything.

alter table public.jobs enable row level security;
alter table public.courses enable row level security;
alter table public.scholarships enable row level security;
alter table public.signups enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Visitors may read published listings
drop policy if exists "Public can read published jobs" on public.jobs;
create policy "Public can read published jobs" on public.jobs
  for select to anon, authenticated using (is_published);

drop policy if exists "Public can read published courses" on public.courses;
create policy "Public can read published courses" on public.courses
  for select to anon, authenticated using (is_published);

drop policy if exists "Public can read published scholarships" on public.scholarships;
create policy "Public can read published scholarships" on public.scholarships
  for select to anon, authenticated using (is_published);

-- Visitors may submit forms, but never read what others submitted
drop policy if exists "Public can join talent pool" on public.signups;
create policy "Public can join talent pool" on public.signups
  for insert to anon, authenticated with check (consent = true);

drop policy if exists "Public can subscribe" on public.newsletter_subscribers;
create policy "Public can subscribe" on public.newsletter_subscribers
  for insert to anon, authenticated with check (true);

drop policy if exists "Public can send messages" on public.contact_messages;
create policy "Public can send messages" on public.contact_messages
  for insert to anon, authenticated with check (true);

-- Table permissions for the public API (RLS above still applies on top of these)
grant select on public.jobs, public.courses, public.scholarships to anon, authenticated;
grant insert on public.signups, public.newsletter_subscribers, public.contact_messages to anon, authenticated;
