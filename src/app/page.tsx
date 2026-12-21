import Link from "next/link";
import { JobCard } from "@/components/JobCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getOpenJobs } from "@/lib/data";
import { jobCategories, site } from "@/lib/site";

const sections = [
  { href: "/jobs", title: "Green jobs & internships", text: "Roles in renewable energy, ESG, green construction, RMG sustainability and more." },
  { href: "/skills", title: "Skills & training", text: "Courses that build the skills green employers ask for." },
  { href: "/scholarships", title: "Scholarships & education", text: "Funded study in environment, climate and sustainability." },
  { href: "/talent-pool", title: "Green talent pool", text: "Add your profile so green employers can find you." },
  { href: "/tenders", title: "Tenders & procurement", text: "Green tenders and procurement notices in one place." },
  { href: "/conferences", title: "Conferences & events", text: "Green job fairs, conferences and workshops." },
  { href: "/work-with-us", title: "Green hiring & capacity", text: "Hiring support and training for organisations going green." },
  { href: "/blog", title: "Insights", text: "Guides and short research on the green economy in Bangladesh." },
];

export default async function HomePage() {
  const jobs = (await getOpenJobs()).slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="container-page py-16 sm:py-24">
          <p className="badge">Bangladesh&apos;s green jobs portal</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-brand-900 sm:text-5xl">
            Find your green career in Bangladesh
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-700">{site.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/jobs" className="btn-primary px-6 py-3 text-base">Browse green jobs</Link>
            <Link href="/talent-pool" className="btn-secondary px-6 py-3 text-base">Join the talent pool</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {jobCategories.map((c) => (
              <li key={c.value}>
                <Link href={`/jobs?category=${c.value}`} className="badge bg-white ring-1 ring-brand-200 hover:bg-brand-100">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Latest jobs */}
      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">Latest green jobs</h2>
          <Link href="/jobs" className="text-sm font-semibold text-brand-700 hover:underline">See all jobs →</Link>
        </div>
        <div className="mt-6 grid gap-4">
          {jobs.length > 0 ? jobs.map((job) => <JobCard key={job.id} job={job} />) : (
            <p className="text-slate-600">New listings are on the way. Check back soon.</p>
          )}
        </div>
      </section>

      {/* Sections */}
      <section className="bg-slate-50 py-12">
        <div className="container-page">
          <h2 className="text-2xl font-bold text-slate-900">Everything green, in one place</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((s) => (
              <Link key={s.href} href={s.href} className="card hover:border-brand-300 hover:shadow-md">
                <h3 className="font-semibold text-brand-800">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What is a green job */}
      <section className="container-page grid gap-8 py-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">What counts as a green job?</h2>
          <p className="mt-3 text-slate-700">
            Many green roles don&apos;t have &ldquo;green&rdquo; in the title. We list a job if it is in a green sector, if its
            main tasks reduce harm to the environment, or if it is part of a climate or environment programme.
          </p>
          <Link href="/about#green-job-definition" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
            Read our definition →
          </Link>
        </div>
        <div className="card bg-brand-50">
          <h2 className="text-xl font-bold text-brand-900">Get new green jobs by email</h2>
          <p className="mt-2 text-sm text-slate-700">One short email a week with new jobs, courses and scholarships.</p>
          <div className="mt-4"><NewsletterForm /></div>
        </div>
      </section>

      {/* Employers */}
      <section className="bg-brand-800 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Hiring for green roles?</h2>
            <p className="mt-2 text-brand-100">Reach students and graduates from across Bangladesh who want to work in the green economy.</p>
          </div>
          <Link href="/employers" className="btn bg-white px-6 py-3 text-base text-brand-800 hover:bg-brand-100">For employers</Link>
        </div>
      </section>
    </>
  );
}
