import Link from "next/link";
import { JobCard } from "@/components/JobCard";
import { JobSearchBar } from "@/components/JobSearchBar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getOpenJobs } from "@/lib/data";
import { jobCategories } from "@/lib/site";

const sections = [
  { href: "/jobs", title: "Green jobs & internships", text: "Roles in renewable energy, ESG, green construction, RMG sustainability and more." },
  { href: "/skills", title: "Skills & training", text: "Courses that build the skills green employers ask for." },
  { href: "/scholarships", title: "Scholarships & education", text: "Funded study in environment, climate and sustainability." },
  { href: "/talent-pool", title: "Green talent pool", text: "Add your profile so green employers can find you." },
  { href: "/tenders", title: "Tenders & procurement", text: "Green tenders, RFPs and procurement notices in one place." },
  { href: "/conferences", title: "Conferences & events", text: "Green job fairs, conferences, webinars and workshops." },
  { href: "/work-with-us", title: "Green hiring & capacity", text: "Hiring support and training for organisations going green." },
  { href: "/blog", title: "Insights", text: "Guides and short research on the green economy in Bangladesh." },
];

const popularSearches = ["Solar", "ESG", "Sustainability", "Climate", "Environment", "Internship"];

export default async function HomePage() {
  const all = await getOpenJobs();
  const latest = all.slice(0, 6);
  const closing = all.filter((j) => j.closing_soon).slice(0, 3);
  const counts = Object.fromEntries(jobCategories.map((c) => [c.value, all.filter((j) => j.category === c.value).length]));

  return (
    <>
      {/* Hero: search first */}
      <section className="relative overflow-hidden bg-navy-800">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-300">Bangladesh&apos;s green jobs portal</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Find a career that&apos;s good for you <span className="text-teal-400">and the planet</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-100">
            Green jobs, internships, training and scholarships across Bangladesh, all in one place.
          </p>
          <div className="mt-8 max-w-4xl">
            <JobSearchBar large />
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-navy-100">
            Popular:
            {popularSearches.map((s) => (
              <Link key={s} href={`/jobs?q=${encodeURIComponent(s)}`} className="rounded-full border border-navy-600 px-3 py-1 hover:border-teal-400 hover:text-white">
                {s}
              </Link>
            ))}
          </p>
        </div>
      </section>

      {/* Browse by sector */}
      <section className="container-page py-12">
        <h2 className="text-2xl font-bold text-navy-800">Browse by sector</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {jobCategories.map((c) => (
            <Link key={c.value} href={`/jobs?category=${c.value}`} className="card flex flex-col justify-between p-4 hover:border-brand-300 hover:shadow-md">
              <span className="font-semibold text-navy-800">{c.label}</span>
              <span className="mt-2 text-sm text-brand-700">{counts[c.value]} open {counts[c.value] === 1 ? "job" : "jobs"}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest + closing soon */}
      <section className="container-page grid gap-8 pb-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold text-navy-800">Latest green jobs</h2>
            <Link href="/jobs" className="text-sm font-semibold text-brand-700 hover:underline">See all {all.length} jobs →</Link>
          </div>
          <div className="mt-6 grid gap-4">
            {latest.length > 0 ? latest.map((job) => <JobCard key={job.id} job={job} />) : (
              <p className="text-slate-600">New listings are on the way. Check back soon.</p>
            )}
          </div>
        </div>
        <aside className="space-y-6">
          {closing.length > 0 && (
            <div className="card">
              <h2 className="font-bold text-navy-800">Closing soon</h2>
              <ul className="mt-3 divide-y divide-slate-100">
                {closing.map((j) => (
                  <li key={j.id} className="py-2">
                    <Link href={`/jobs/${j.id}`} className="font-medium text-navy-800 hover:text-brand-700">{j.title}</Link>
                    <p className="text-xs text-slate-500">{j.employer}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="card bg-brand-50">
            <h2 className="font-bold text-navy-800">Get new green jobs by email</h2>
            <p className="mt-1 text-sm text-slate-700">One short email a week with new jobs, courses and scholarships.</p>
            <div className="mt-4"><NewsletterForm /></div>
          </div>
          <div className="card">
            <h2 className="font-bold text-navy-800">Let employers find you</h2>
            <p className="mt-1 text-sm text-slate-700">Join the green talent pool and hear about roles that match your interests.</p>
            <Link href="/talent-pool" className="btn-secondary mt-4">Join the talent pool</Link>
          </div>
        </aside>
      </section>

      {/* Sections */}
      <section className="bg-navy-50 py-12">
        <div className="container-page">
          <h2 className="text-2xl font-bold text-navy-800">Everything green, in one place</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((s) => (
              <Link key={s.href} href={s.href} className="card hover:border-brand-300 hover:shadow-md">
                <h3 className="font-semibold text-brand-700">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What is a green job */}
      <section className="container-page py-12">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-navy-800">What counts as a green job?</h2>
          <p className="mt-3 text-slate-700">
            Many green roles don&apos;t have &ldquo;green&rdquo; in the title. We list a job if it is in a green sector, if its
            main tasks reduce harm to the environment, or if it is part of a climate or environment programme.
          </p>
          <Link href="/about#green-job-definition" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
            Read our definition →
          </Link>
        </div>
      </section>

      {/* Employers */}
      <section className="bg-brand-700 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Hiring for green roles?</h2>
            <p className="mt-2 text-brand-100">Post a job for free during our launch and reach green-ready graduates across Bangladesh.</p>
          </div>
          <Link href="/employers" className="btn bg-white px-6 py-3 text-base text-brand-800 hover:bg-brand-100">Post a job</Link>
        </div>
      </section>
    </>
  );
}
