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


-- =====================================================================
-- ACCOUNTS: applicants, recruiters and admins (added Dec 2026)
-- =====================================================================

-- One profile per login. Created automatically when someone signs up.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'applicant' check (role in ('applicant','recruiter','admin')),
  email text,
  full_name text check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 30),
  -- applicants
  university text check (char_length(university) <= 150),
  field_of_study text check (char_length(field_of_study) <= 150),
  graduation_year int check (graduation_year between 1980 and 2035),
  linkedin_url text check (char_length(linkedin_url) <= 300),
  about text check (char_length(about) <= 2000),
  cv_path text,                  -- file in the private "cvs" storage bucket
  photo_path text,               -- optional profile picture in the private "photos" bucket
  -- recruiters
  company_name text check (char_length(company_name) <= 150),
  company_website text check (char_length(company_website) <= 300),
  designation text check (char_length(designation) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Columns added after the first accounts version (safe to run again)
alter table public.profiles add column if not exists photo_path text;
alter table public.profiles add column if not exists recruiter_status text
  check (recruiter_status in ('pending','approved','rejected'));   -- admins approve recruiter accounts
alter table public.profiles add column if not exists review_note text;

-- Is the logged-in user an admin? (used by the security rules below)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- An approved recruiter (new recruiter accounts wait for an admin first)
create or replace function public.is_recruiter()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'recruiter' and recruiter_status = 'approved');
$$;

create or replace function public.is_applicant()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'applicant');
$$;

-- New sign-up -> new profile. People can choose applicant or recruiter, never admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role, recruiter_status, full_name, phone, company_name)
  values (
    new.id,
    new.email,
    case when new.raw_user_meta_data->>'role' = 'recruiter' then 'recruiter' else 'applicant' end,
    case when new.raw_user_meta_data->>'role' = 'recruiter' then 'pending' end,
    left(new.raw_user_meta_data->>'full_name', 120),
    left(new.raw_user_meta_data->>'phone', 30),
    left(new.raw_user_meta_data->>'company_name', 150)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Logged-in users can't change their own role (only admins, or you in the dashboard, can).
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role
      or new.recruiter_status is distinct from old.recruiter_status
      or new.review_note is distinct from old.review_note)
     and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an admin can change account type or approval';
  end if;
  new.email := old.email;          -- email comes from the login, not the form
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Jobs: recruiters' jobs wait for admin approval
alter table public.jobs add column if not exists posted_by uuid references public.profiles(id) on delete set null;
alter table public.jobs add column if not exists status text not null default 'approved'
  check (status in ('pending','approved','rejected'));
alter table public.jobs add column if not exists review_note text;
alter table public.jobs add column if not exists reviewed_at timestamptz;
alter table public.jobs alter column apply_url drop not null;   -- recruiter jobs can take applications on the site
create index if not exists jobs_status_idx on public.jobs (status);
create index if not exists jobs_posted_by_idx on public.jobs (posted_by);

-- Applications from applicants to recruiter jobs
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  applicant_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  cover_note text check (char_length(cover_note) <= 3000),
  cv_path text,
  photo_path text,
  applicant_name text check (char_length(applicant_name) <= 120),
  applicant_phone text check (char_length(applicant_phone) <= 30),
  applicant_email text check (char_length(applicant_email) <= 200),
  status text not null default 'submitted'
    check (status in ('submitted','reviewed','shortlisted','rejected','hired')),
  created_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);
create index if not exists applications_job_idx on public.applications (job_id);
alter table public.applications add column if not exists photo_path text;
alter table public.applications add column if not exists applicant_name text;
alter table public.applications add column if not exists applicant_phone text;
alter table public.applications add column if not exists applicant_email text;

-- Did this person apply to one of the logged-in recruiter's jobs?
-- (security definer so the rules below don't loop into each other)
create or replace function public.applied_to_my_jobs(applicant uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.applications a join public.jobs j on j.id = a.job_id
                 where a.applicant_id = applicant and j.posted_by = auth.uid());
$$;


-- ============ SECURITY RULES FOR ACCOUNTS ============

alter table public.profiles enable row level security;
alter table public.applications enable row level security;

-- Profiles: you see and edit your own; admins see and edit all;
-- recruiters see the profiles of people who applied to their jobs.
drop policy if exists "Own profile" on public.profiles;
create policy "Own profile" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "Recruiters see their applicants" on public.profiles;
create policy "Recruiters see their applicants" on public.profiles
  for select to authenticated using (public.applied_to_my_jobs(id));

drop policy if exists "Edit own profile" on public.profiles;
create policy "Edit own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Jobs: the public sees approved jobs only
drop policy if exists "Public can read published jobs" on public.jobs;
create policy "Public can read published jobs" on public.jobs
  for select to anon, authenticated using (is_published and status = 'approved');

drop policy if exists "Recruiters see own jobs" on public.jobs;
create policy "Recruiters see own jobs" on public.jobs
  for select to authenticated using (posted_by = auth.uid());

drop policy if exists "Recruiters post jobs for review" on public.jobs;
create policy "Recruiters post jobs for review" on public.jobs
  for insert to authenticated
  with check (public.is_recruiter() and posted_by = auth.uid() and status = 'pending'
              and review_note is null and reviewed_at is null);

drop policy if exists "Admins manage jobs" on public.jobs;
create policy "Admins manage jobs" on public.jobs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Applications
drop policy if exists "Applicants apply" on public.applications;
create policy "Applicants apply" on public.applications
  for insert to authenticated
  with check (applicant_id = auth.uid() and status = 'submitted'
    and public.is_applicant()
    and exists (select 1 from public.jobs j where j.id = job_id
                and j.is_published and j.status = 'approved' and j.posted_by is not null));

drop policy if exists "See own applications" on public.applications;
create policy "See own applications" on public.applications
  for select to authenticated using (
    applicant_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.jobs j where j.id = job_id and j.posted_by = auth.uid()));

drop policy if exists "Recruiters update application status" on public.applications;
create policy "Recruiters update application status" on public.applications
  for update to authenticated
  using (public.is_admin() or exists (select 1 from public.jobs j where j.id = job_id and j.posted_by = auth.uid()))
  with check (public.is_admin() or exists (select 1 from public.jobs j where j.id = job_id and j.posted_by = auth.uid()));

-- Admins can read form submissions in the dashboard
drop policy if exists "Admins read talent pool" on public.signups;
create policy "Admins read talent pool" on public.signups for select to authenticated using (public.is_admin());
drop policy if exists "Admins read newsletter" on public.newsletter_subscribers;
create policy "Admins read newsletter" on public.newsletter_subscribers for select to authenticated using (public.is_admin());
drop policy if exists "Admins read messages" on public.contact_messages;
create policy "Admins read messages" on public.contact_messages for select to authenticated using (public.is_admin());

grant select, update on public.profiles to authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant select, insert on public.applications to authenticated;
grant update (status) on public.applications to authenticated;
grant select on public.signups, public.newsletter_subscribers, public.contact_messages to authenticated;
-- The old anonymous "post a job" form is replaced by recruiter accounts
revoke insert on public.job_submissions from anon;

-- ============ CVs AND PROFILE PICTURES (private storage) ============
-- Files are stored as <bucket>/<user id>/<file name>.
-- CVs: PDF, max 3 MB. Photos: JPG/PNG/WebP, max 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 3145728, array['application/pdf'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Upload own CV" on storage.objects;
drop policy if exists "Upload own files" on storage.objects;
create policy "Upload own files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('cvs','photos') and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Read CVs" on storage.objects;
drop policy if exists "Read files" on storage.objects;
create policy "Read files" on storage.objects
  for select to authenticated
  using (bucket_id in ('cvs','photos') and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
    or public.applied_to_my_jobs(((storage.foldername(name))[1])::uuid)));

drop policy if exists "Delete own CV" on storage.objects;
drop policy if exists "Delete own files" on storage.objects;
create policy "Delete own files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('cvs','photos') and (storage.foldername(name))[1] = auth.uid()::text);

-- ============ ADMINS ============
-- Admins sign up on the website like anyone else, then get promoted with
-- this line (run it on its own in the SQL Editor, with the real email):
--
--   update public.profiles set role = 'admin', recruiter_status = null
--   where email in ('admin@example.com');
--
-- To add more admins later, add their emails to the list and run it again.
-- (Admin emails are kept out of this file because the code is on GitHub.)
