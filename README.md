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

- [ ] Brand colours (top of [`src/app/globals.css`](src/app/globals.css); emerald green for now)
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
| `data-templates/` | CSV templates for bulk-importing listings |

## Sections

| Section | Status |
| --- | --- |
| Jobs & internships, Skills & training, Scholarships | Working (from Supabase) |
| Talent pool sign-up, newsletter, contact | Working (saves to Supabase) |
| About, Work with us, Blog | Working |
| Talent profiles, Tenders, Conferences, Employer posting | Preview pages until the public launch |

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Production build (run before pushing to catch errors) |
| `npm run lint` | Check code style |

## License

MIT. See [LICENSE](LICENSE).
