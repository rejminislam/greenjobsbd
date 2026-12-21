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
  experience_level text,         -- Entry / Mid / Senior
  location text,
  salary text,                   -- free text, e.g. "BDT 40,000–60,000 / month" or "Negotiable"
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

-- Columns added after the first version (safe to run again)
alter table public.jobs add column if not exists experience_level text;
alter table public.jobs add column if not exists salary text;

create table if not exists public.tenders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  buyer text not null,           -- who is buying: agency, NGO, company
  tender_type text,              -- Tender / RFP / RFQ / EOI
  category text,                 -- optional, same values as jobs.category
  location text,
  description text,
  url text not null,             -- link to the official notice
  deadline date,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organiser text not null,
  event_type text,               -- Conference / Job fair / Webinar / Workshop / Training
  location text,
  is_online boolean not null default false,
  start_date date not null,
  end_date date,                 -- leave empty for one-day events
  description text,
  url text,                      -- registration or info link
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

-- Jobs sent in by employers. They wait here until the team approves them.
-- To approve: Table Editor > job_submissions > change "status" to approved.
-- The job is then copied into "jobs" automatically (see the trigger below).
create table if not exists public.job_submissions (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  organisation text not null check (char_length(organisation) between 2 and 150),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  contact_email text not null check (char_length(contact_email) <= 200),
  contact_phone text check (char_length(contact_phone) <= 30),
  title text not null check (char_length(title) between 3 and 150),
  category text not null check (category in (
    'renewable-energy','green-construction','rmg-sustainability',
    'esg-green-finance','climate-smart-agriculture','ngo-development')),
  job_type text check (char_length(job_type) <= 30),
  experience_level text check (char_length(experience_level) <= 20),
  location text check (char_length(location) <= 100),
  salary text check (char_length(salary) <= 100),
  description text not null check (char_length(description) between 30 and 5000),
  apply_url text not null check (apply_url ~ '^(https?://|mailto:)' and char_length(apply_url) <= 300),
  deadline date,
  review_note text,              -- for the team: why rejected, edits made, etc.
  job_id uuid references public.jobs(id) on delete set null,  -- filled in when approved
  created_at timestamptz not null default now()
);

-- When a submission is switched to "approved", publish it as a job (once).
create or replace function public.publish_approved_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and new.job_id is null then
    insert into public.jobs (title, employer, category, job_type, experience_level, location,
                             salary, description, apply_url, deadline, source)
    values (new.title, new.organisation, new.category, new.job_type, new.experience_level,
            new.location, new.salary, new.description, new.apply_url, new.deadline,
            'Posted by employer')
    returning id into new.job_id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_submission_approved on public.job_submissions;
create trigger on_submission_approved
  before update of status on public.job_submissions
  for each row execute function public.publish_approved_submission();

revoke execute on function public.publish_approved_submission() from public, anon, authenticated;

-- Faster filtering
create index if not exists jobs_category_idx on public.jobs (category);
create index if not exists jobs_deadline_idx on public.jobs (deadline);
create index if not exists events_start_idx on public.events (start_date);
create index if not exists submissions_status_idx on public.job_submissions (status);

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
alter table public.tenders enable row level security;
alter table public.events enable row level security;
alter table public.job_submissions enable row level security;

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

drop policy if exists "Public can read published tenders" on public.tenders;
create policy "Public can read published tenders" on public.tenders
  for select to anon, authenticated using (is_published);

drop policy if exists "Public can read published events" on public.events;
create policy "Public can read published events" on public.events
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

drop policy if exists "Employers can submit jobs" on public.job_submissions;
create policy "Employers can submit jobs" on public.job_submissions
  for insert to anon, authenticated
  with check (status = 'pending' and job_id is null and review_note is null);

-- Table permissions for the public API (RLS above still applies on top of these)
grant select on public.jobs, public.courses, public.scholarships, public.tenders, public.events to anon, authenticated;
grant insert on public.signups, public.newsletter_subscribers, public.contact_messages, public.job_submissions to anon, authenticated;
