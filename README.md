# GreenJobsBD

Bangladesh's portal for green jobs, skills and opportunities. A Devtale initiative.

GreenJobsBD brings green jobs and internships, training courses, scholarships, tenders, events and a
green talent pool into one place for young people, and connects employers with green-ready talent.

## Tech stack

- [Next.js](https://nextjs.org) (App Router, TypeScript) with [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com) (PostgreSQL) for listings and form submissions, with row-level security
- Hosted on [Vercel](https://vercel.com); every push to `main` deploys automatically

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm run dev                  # http://localhost:3000
```

Without `.env.local` the site runs with built-in sample data, so you can explore it straight away.

**New to web development?** Follow [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) step by step:
it covers installing tools, Supabase, GitHub, Vercel, domain, analytics and everyday editing.

## ⚠️ Placeholders to replace

These show on the site with a **yellow highlight** until you change them in
[`src/lib/site.ts`](src/lib/site.ts) (the block marked `⚠️ PLACEHOLDERS`):

- [ ] Contact email
- [ ] Facebook page link
- [ ] LinkedIn page link
- [ ] Instagram link

Also still to decide:

- [x] Brand colours: Devtale navy `#1D2E62` and turquoise `#34C2D5` from the visiting card, plus a
      complementary green `#13865A` (all in [`src/app/globals.css`](src/app/globals.css))
- [ ] Logo (placeholder leaf in [`src/components/Header.tsx`](src/components/Header.tsx))
- [ ] Domain (free `*.vercel.app` address for now; `greenjobsbd.com` later)

## Project layout

| Path | What it is |
| --- | --- |
| `src/app/` | Pages: one folder per URL (`jobs/`, `skills/`, `scholarships/`, `about/` …) |
| `src/app/actions.ts` | Saves talent pool, newsletter and contact form submissions |
| `src/components/` | Header, footer, forms, job card and other shared pieces |
| `src/lib/site.ts` | Site name, menus, job categories, contact details |
| `src/lib/data.ts` | Reads listings from Supabase (cached for a few minutes) |
| `src/content/posts.ts` | Blog articles |
| `supabase/schema.sql` | Database tables and security rules: run once in the Supabase SQL Editor |
| `data-templates/` | CSV templates for bulk-importing jobs, courses, scholarships, tenders and events |

## Sections

| Section | Status |
| --- | --- |
| Jobs & internships, Skills & training, Scholarships | Working (from Supabase) |
| Talent pool sign-up, newsletter, contact | Working (saves to Supabase) |
| About, Work with us, Blog | Working |
| Tenders & procurement, Conferences & events | Working (from Supabase) |
| Employer job posting | Working: submissions wait in Supabase until approved |
| Talent profiles with CV upload | Preview page until user accounts are added |

## Design inspiration

The layout borrows common patterns from established job sites. Only the ideas were reused, not their
code, artwork, text or branding.

| Feature here | Inspired by | What we took |
| --- | --- | --- |
| Search-first home page with **keyword + location** boxes | [Glassdoor](https://www.glassdoor.com), [Indeed](https://www.indeed.com) | Putting job search at the top of the home page, with two side-by-side fields |
| **Popular searches** under the search box | Glassdoor, Indeed | One-click shortcuts for common searches (Solar, ESG, Climate…) |
| **Filter sidebar** (sector, job type, experience) and **sort** (most recent / closing soonest) | Glassdoor, LinkedIn Jobs | Filters beside the results; every filter is in the link so searches can be shared |
| **Job cards** with company initials, salary, "New" and "Closing soon" tags | Glassdoor | Compact cards that show the key facts without opening the job |
| **Job page** with a summary box (salary, type, deadline…) and **Similar jobs** | Glassdoor, LinkedIn Jobs | Overview panel beside the description; related roles underneath |
| **Browse by sector** tiles with job counts | [Bdjobs](https://www.bdjobs.com) | Category tiles with counts, familiar to job seekers in Bangladesh |
| **Post a job** in three steps, reviewed before going live | Glassdoor / Indeed employer pages | Simple employer form with a clear "what happens next" |
| Structured data for **Google for Jobs** | Google's [JobPosting guidelines](https://developers.google.com/search/docs/appearance/structured-data/job-posting) | Jobs can show up in Google's job search results |

## Accounts and roles

| Role | Signs up at | Can |
| --- | --- | --- |
| Job seeker (default) | `/signup` | Search without an account; sign up to apply with a CV (PDF), optional photo and cover letter; follow application status in **My account** |
| Recruiter | `/signup?as=recruiter` | After an admin approves the account: post jobs (each job is approved by an admin too), see applicants, open CVs, set status |
| Admin | promoted with SQL (see the setup guide, Part 11) | `/admin`: approve recruiters and jobs, see all accounts, messages, and the 12-hour / 6-hour summaries |

Admins log in at `/admin/login` (there's a small "Admin login" link on the log in page).
CVs and photos are stored in private Supabase Storage buckets; only the applicant, the recruiter
they applied to, and admins can open them.

## Approving recruiters and jobs

Use the **Approvals** tab of the admin dashboard (`/admin`). Approved jobs go live straight away.
The old `job_submissions` table is kept only for history.

## Dark mode

The moon/sun button in the header switches themes and remembers the choice. Dark colours are set
in the `[data-theme="dark"]` block of `src/app/globals.css`.

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Production build (run before pushing to catch errors) |
| `npm run lint` | Check code style |

## License

MIT. See [LICENSE](LICENSE).
