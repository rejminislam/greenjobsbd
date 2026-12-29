# GreenJobsBD: step-by-step setup guide

This guide assumes you can code but are new to web development. Follow the parts in order.
Each part ends with a **Check** so you know it worked before moving on.

Your project folder is `E:\Devtale\Website\greenjobsbd`. Commands below are typed in a terminal
**inside that folder** (Part 1 shows how).

---

## Part 0: What the pieces are (2-minute read)

| Piece | What it does | Comparable to |
| --- | --- | --- |
| **Node.js / npm** | Runs JavaScript on your computer; `npm` downloads libraries | Python + pip |
| **Next.js** | The framework the site is built with. Each folder in `src/app` is a page | Django / Spring Boot for websites |
| **React / TSX** | How pages are written: HTML-like tags inside TypeScript | Templates with real code |
| **Tailwind CSS** | Styling with short class names, e.g. `text-lg font-bold` | Inline styles, but tidy |
| **Supabase** | Your database (PostgreSQL) with a web dashboard and a ready-made API | A hosted Postgres + admin panel |
| **GitHub** | Stores your code and its history online | — |
| **Vercel** | Hosts the site. Every time you push to GitHub, it rebuilds and publishes | Automatic deploy server |

How a visitor's request flows: **Browser → Vercel (runs Next.js) → Supabase (reads jobs) → page sent back.**

---

## Part 1: Install the tools (once)

1. **Node.js**: go to https://nodejs.org, download the **LTS** version for Windows, install with default options.
2. **Git**: you already have it (your folder is a Git repository). If `git --version` fails, install from https://git-scm.com.
3. **VS Code**: https://code.visualstudio.com (you may already have it). Useful extensions:
   *Tailwind CSS IntelliSense*, *ESLint*.

Open the project: in VS Code, **File > Open Folder…** and choose `E:\Devtale\Website\greenjobsbd`.
Open a terminal inside VS Code with **Terminal > New Terminal** (or `` Ctrl+` ``).

**Check:** in that terminal, `node -v` prints `v24…` or newer and `npm -v` prints a version.

---

## Part 2: Run the site on your computer

In the VS Code terminal:

```powershell
npm install      # downloads libraries into node_modules (takes 1–2 minutes, only needed once)
npm run dev      # starts the site in "development mode"
```

Open http://localhost:3000 in your browser.

You'll see the site with a few **sample** jobs marked "(sample)". They are built into the code so the
site works before the database is connected. Once Supabase is connected (Part 3), real data replaces them.

While `npm run dev` is running, any file you save updates the browser instantly. Stop it with `Ctrl+C`.

**Check:** the home page, Jobs (try the filters), Skills, Scholarships, About and Talent Pool all open.
(The forms will say "Sign-ups aren't switched on yet" until Part 3.)

### Where things are

```
greenjobsbd/
├─ src/app/                 ← one folder per page (folder name = web address)
│  ├─ page.tsx              ← Home page  (/)
│  ├─ jobs/page.tsx         ← Jobs list  (/jobs)
│  ├─ jobs/[id]/page.tsx    ← One job    (/jobs/<id>)
│  ├─ skills/  scholarships/  about/  talent-pool/  work-with-us/  blog/
│  ├─ tenders/  conferences/  employers/      ← demo pages for now
│  ├─ actions.ts            ← code that saves form submissions to Supabase
│  ├─ layout.tsx            ← wraps every page (header, footer, site title)
│  ├─ globals.css           ← BRAND COLOURS live at the top of this file
│  └─ sitemap.ts, robots.ts ← for Google
├─ src/components/          ← reusable pieces: header, footer, forms, job card
├─ src/lib/site.ts          ← site name, menus, job categories, contact email, social links
├─ src/lib/data.ts          ← code that reads jobs/courses/scholarships from Supabase
├─ src/content/posts.ts     ← blog articles
├─ supabase/schema.sql      ← creates the database tables and security rules
├─ data-templates/*.csv     ← spreadsheet templates for bulk-adding listings
└─ .env.example             ← template for your secret settings
```

---

## Part 3: Set up Supabase (the database)

### 3.1 Create the project
1. Go to https://supabase.com and **Sign up** (use "Continue with GitHub" to keep things in one place).
2. Create an **organization** (name: Devtale), plan **Free** for now.
3. **New project**: name `greenjobsbd`, set a strong database password (save it in a password manager),
   region **Southeast Asia (Singapore)**, the closest to Bangladesh. Wait ~2 minutes while it starts.

### 3.2 Create the tables
1. In the left sidebar, open **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` in VS Code, copy all of it, paste it into the editor, and click **Run**.
3. Open **Table Editor**. You should see nine tables: `jobs`, `courses`, `scholarships`, `tenders`,
   `events`, `job_submissions`, `signups`, `newsletter_subscribers`, `contact_messages`.
   Each shows **RLS enabled**.

> **Updating later:** when the code gets new database features, `schema.sql` is updated too. Just run
> the whole file again. It only adds what's missing and never deletes your data.

What the security rules do: visitors can **read** published listings and **add** form entries, but can
never read anyone's sign-up details. You, logged into the dashboard, can see and edit everything.

### 3.3 Connect the site to Supabase
1. In Supabase, click the **Connect** button at the top of the project (or go to
   **Project Settings > API Keys**). Copy the **Project URL** and the **Publishable key**
   (starts with `sb_publishable_`; older projects call it the `anon` key).
   Never copy the **secret** / `service_role` key into the website.
2. In VS Code, make a copy of `.env.example` and name it `.env.local` (same folder).
3. Paste your values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. Stop the dev server (`Ctrl+C`) and start it again: `npm run dev`. (Env files are only read at start.)

`.env.local` is listed in `.gitignore`, so it is never uploaded to GitHub.

### 3.4 Add listings
- **One at a time:** Table Editor → `jobs` → **Insert row**. Fill title, employer, category, apply_url
  (and the rest if you have it). Leave `id` and `created_at` empty; they fill themselves.
- **Many at once:** fill `data-templates/jobs.csv` (or a Google Sheet with the same columns → Download as CSV),
  then Table Editor → `jobs` → **Insert → Import data from CSV**. See `data-templates/README.md` for the rules.
- To hide a listing without deleting it, set `is_published` to `false`.
- Jobs whose `deadline` has passed disappear from the site automatically.

New rows appear on the site within about 5 minutes (results are cached to keep the site fast).

**Check:** the sample jobs are gone and your own jobs show. Submit the Talent Pool form, then look in
Table Editor → `signups`: your entry is there.

> Note: free Supabase projects pause after a week with no activity. Upgrade to Pro (planned for
> month 2) before launch, or just open the dashboard if it pauses.

---

## Part 4: Upload the code to GitHub

Your folder is already linked to `github.com/rejminislam/greenjobsbd`. In the VS Code terminal:

```powershell
git status                 # lists new and changed files (node_modules and .env.local must NOT appear)
git add .                  # stage everything
git commit -m "Add GreenJobsBD site: Next.js, Tailwind, Supabase"
git push                   # upload to GitHub
```

If Git asks you to sign in, a browser window opens; sign in to GitHub and approve.
If it says "Please tell me who you are", run once:
`git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

**Using GitHub Desktop instead:** open the repository, type a summary in the bottom-left box, click
**Commit to main**, then **Push origin**. It does exactly the same as the commands above.

Tip: VS Code's **Source Control** panel (the branch icon on the left) does the same with buttons.

**Check:** open your repository on github.com. You see `src`, `supabase`, `docs` etc.,
and **no** `.env.local` file.

Consider making the repository **private** (GitHub → repo → Settings → General → Danger Zone →
Change visibility). Vercel works with private repositories.

---

## Part 5: Publish the site with Vercel

1. Go to https://vercel.com → **Sign Up** → **Continue with GitHub**.
2. Choose a plan. **Hobby** is free and fine for building and testing. Vercel's terms limit Hobby to
   personal, non-commercial use, and GreenJobsBD is a Devtale project with planned revenue, so switch to
   **Pro** (it starts with a free trial) before the soft launch on 5 January.
3. **Add New… → Project** → find `greenjobsbd` → **Import**.
   If it isn't listed, click "Adjust GitHub App Permissions" and give Vercel access to that repository.
4. Vercel detects **Next.js** automatically. Leave build settings as they are.
5. Open **Environment Variables** and add the same names and values as in your `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). For now set
   `NEXT_PUBLIC_SITE_URL` to the address Vercel gives you (you'll change it after Part 6).
6. Click **Deploy**. After 1–2 minutes you get a free address like `greenjobsbd.vercel.app`
   (or `greenjobsbd-xxxx.vercel.app` if that name is taken). **You don't need to buy a domain for this.**
   You can rename it under **Settings → Domains** → edit the `.vercel.app` entry.
7. Set `NEXT_PUBLIC_SITE_URL` to that address (e.g. `https://greenjobsbd.vercel.app`) and redeploy
   (**Deployments → ⋯ → Redeploy**), so the sitemap and link previews use it.

From now on, **every `git push` to `main` redeploys the site automatically.**

**Check:** open the `.vercel.app` link on your phone. Jobs load and the Talent Pool form saves.

If a deploy fails: Vercel → project → **Deployments** → click the failed one → read the **Build Logs**.
Run `npm run build` on your computer to see the same error locally.

---

## Part 6: Connect your domain (later, when you buy greenjobsbd.com)

The site works fully on the free `.vercel.app` address, so you can skip this part until you buy the domain.

1. Check and buy the `.com` at any registrar (Namecheap, Cloudflare Registrar, Porkbun, or **Vercel →
   Domains** itself, which connects it automatically and lets you skip step 3).
2. Vercel → project → **Settings → Domains** → **Add** → type your domain (e.g. `greenjobsbd.com`).
   Add the `www.` version too and let Vercel redirect one to the other.
3. Vercel shows the **DNS records** to create (usually an `A` record and a `CNAME`). Log in to where you
   bought the domain, open its DNS settings, and add exactly those records.
4. Wait (minutes to a few hours). Vercel shows **Valid Configuration** and sets up **https** by itself.
5. In Vercel → **Settings → Environment Variables**, change `NEXT_PUBLIC_SITE_URL` to
   `https://greenjobsbd.com` (your domain, no slash at the end), then **Deployments → ⋯ → Redeploy**.

**Check:** `https://yourdomain` opens with a padlock, and `https://yourdomain/sitemap.xml` lists your pages.

---

## Part 7: Analytics and Google Search

**Google Analytics 4**
1. https://analytics.google.com → Admin → Create property → Web data stream with your domain.
2. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
3. Add it in Vercel as `NEXT_PUBLIC_GA_ID`, then redeploy.
4. Check: Analytics → Reports → **Realtime** shows you when you open the site.
   ("Enhanced measurement" counts clicks on Apply links as outbound clicks automatically.)

**Google Search Console**
1. https://search.google.com/search-console → Add property → **URL prefix** → your https address.
2. Choose the **HTML tag** method; copy only the `content="…"` value.
3. Add it in Vercel as `NEXT_PUBLIC_GSC_VERIFICATION`, redeploy, then click **Verify**.
4. In Search Console → **Sitemaps**, submit `sitemap.xml`.

---

## Part 8: Everyday work

### The change loop
1. `npm run dev` and edit files; watch the result at http://localhost:3000.
2. `npm run build` once before pushing; it catches errors Vercel would hit.
3. `git add .` → `git commit -m "what you changed"` → `git push`. Vercel publishes in ~1 minute.

### Common edits
| I want to… | Edit |
| --- | --- |
| Add/remove jobs, courses, scholarships, tenders, events | Supabase Table Editor (no code) |
| Approve a recruiter or a job they posted | log in as admin → **/admin** → **Approvals** tab |
| Add another admin | Part 11.2 |
| See talent pool, newsletter and contact submissions | Supabase → `signups`, `newsletter_subscribers`, `contact_messages` (Export to CSV from there) |
| Change colours (Devtale navy, turquoise and green) | top of `src/app/globals.css` |
| **Replace the yellow-highlighted placeholders** (contact email, Facebook, LinkedIn, Instagram) | the **⚠️ PLACEHOLDERS** block at the top of `src/lib/site.ts` |
| Change site name, menu, job categories | `src/lib/site.ts` (if you add a category, also add it to the `check` list in `schema.sql` and run that part in Supabase) |
| Change page text | the page's `page.tsx` under `src/app/` |
| Add a blog article | copy a block in `src/content/posts.ts` |
| Replace the logo | put `logo.svg` in `public/` and update `Logo()` in `src/components/Header.tsx` |
| Change the favicon | replace `src/app/favicon.ico` |

### Give your teammate access
- **Supabase:** Organization → **Team** → Invite (role *Developer* is enough to edit tables).
- **GitHub:** repo → Settings → **Collaborators** → Add people.
- **Vercel:** Pro team → **Settings → Members**.

### Backups
Supabase → Table Editor → each table → **Export → CSV** weekly until you're on Pro (Pro has daily backups).

---

## Part 9: Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognised | Close and reopen VS Code after installing Node.js |
| Port 3000 is in use | Another `npm run dev` is running; close that terminal, or use the other address it prints |
| Still seeing "(sample)" jobs | `.env.local` is missing, misnamed, or the dev server wasn't restarted |
| Forms say "Something went wrong" | Re-run `supabase/schema.sql`; check the terminal (locally) or Vercel → Logs for the error |
| New Supabase rows not showing | Wait 5 minutes; check `is_published` is true and the deadline hasn't passed |
| Works locally, not on Vercel | Environment variables missing in Vercel, or you didn't redeploy after adding them |
| Error mentioning `Suspense` or "blocking route" | A page reads the URL or the time outside a `<Suspense>` block. Look at `src/app/jobs/page.tsx` for the pattern |

### Learning links
- Next.js tutorial: https://nextjs.org/learn
- Next.js docs (match your installed version): `node_modules/next/dist/docs/`
- Tailwind classes: https://tailwindcss.com/docs
- Supabase docs: https://supabase.com/docs

---

## Part 10: How this maps to your setup sprint

| Sprint day | Guide part |
| --- | --- |
| Mon 21 Dec: accounts, domain | Parts 1, 3.1, 5 (sign-ups), 6.1 |
| Tue 22 Dec: project, GitHub, Vercel, domain | Parts 2, 4, 5, 6 |
| Wed 23 Dec: tables, RLS, first CSV import | Part 3 |
| Thu 24 – Mon 28 Dec: pages and forms | Already built; adjust text, colours, logo (Part 8) |
| Tue 29 Dec: SEO, analytics, email | Part 7 (titles and sitemap are already built) |
| Wed 30 Dec: testing | Test every page on phone and laptop; Chrome → DevTools → Lighthouse |

---

## Part 11: Accounts, admin dashboard and email summaries

The site has three kinds of accounts:
- **Job seekers** (the default). Anyone can search; an account is needed only to apply. They apply with name, phone, optional email, a CV (PDF, up to 3 MB), an optional photo and an optional cover letter.
- **Recruiters** sign up with "Hire talent". An admin approves the account, then each job they post is approved before it shows. They see their applicants, open CVs and set a status (Shortlisted, Interview, and so on), which the job seeker sees in their account.
- **Admins** use **/admin** to approve recruiters and jobs, see every account's details, read messages, and read the summaries.

### 11.1 Update the database (once, after pulling this version)
1. Supabase → **SQL Editor** → **New query**.
2. Paste the whole of `supabase/schema.sql` and press **Run**. It's safe to run again; it only adds what's missing (accounts, applications, the `cvs` and `photos` storage buckets, and the security rules).

### 11.2 Make yourself an admin
1. Open the site and **sign up** normally with the admin's email address.
2. In the SQL Editor, run (with the real address):
   ```sql
   update public.profiles set role = 'admin', recruiter_status = null
   where email in ('admin@example.com');
   ```
3. Log out and log in again at **/admin/login**. To add more admins later, have them sign up, then put several addresses in the brackets: `('a@x.org', 'b@x.org')`.

Nobody can make themselves an admin from the website; the database blocks it.

### 11.3 Supabase Auth settings
Supabase → **Authentication**:
1. **Sign In / Providers → Email**: turn **Confirm email** OFF, then **Save**. Supabase's built-in email only reaches your own team members (about 2 emails an hour), so confirmation emails would never reach real visitors. With it off, people are logged in right after signing up.
2. **URL Configuration**: set **Site URL** to `https://greenjobsbd.vercel.app` and add these **Redirect URLs**: `https://greenjobsbd.vercel.app/**` and `http://localhost:3000/**`.

"Forgot password" emails use the same built-in sender, so they only reach team members until an email service is connected (11.4). Until then an admin can help someone reset their password from Supabase → Authentication → Users.

### 11.4 Email summaries (ready, switched off for now)
The **Summaries** tab in /admin always shows both summaries:
- **Site summary**: what happened in the last 12 hours.
- **Requests**: recruiters and jobs waiting for approval (meant for every 6 hours; skipped when nothing is waiting).

To have them emailed later you need an email service and a scheduler:
1. Create a free [Resend](https://resend.com) account and verify a domain you control (for example `devtale.org`; the Devtale IT person adds a few DNS records).
2. In Vercel → Project → **Settings → Environment Variables**, add:
   | Name | Value |
   | --- | --- |
   | `CRON_SECRET` | any long random text |
   | `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → secret key (never share it) |
   | `RESEND_API_KEY` | from Resend |
   | `DIGEST_FROM` | e.g. `GreenJobsBD <alerts@devtale.org>` |
   | `DIGEST_TO` | the admin address(es), comma-separated |
   Then **Redeploy**.
3. Vercel's free plan runs scheduled jobs only once a day, so use a free scheduler such as cron-job.org with two jobs, each sending the header `Authorization: Bearer <your CRON_SECRET>`:
   - every 12 hours: `https://greenjobsbd.vercel.app/api/digest?kind=summary`
   - every 6 hours: `https://greenjobsbd.vercel.app/api/digest?kind=requests`

### 11.5 Push a new version live
1. In the project folder run `npm install` (new packages were added), then `npm run dev` and try it at http://localhost:3000.
2. If `supabase/schema.sql` changed, run it again in the SQL Editor (11.1).
3. GitHub Desktop → write a summary → **Commit to main** → **Push origin**.
4. Vercel builds and publishes automatically in 1–2 minutes. Check the **Deployments** tab; a red "Error" there shows the reason in its build log.
