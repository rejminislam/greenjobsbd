import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";
import { PageHeader } from "@/components/PageHeader";
import { getOpenJobs } from "@/lib/data";
import { jobCategories } from "@/lib/site";

export const metadata: Metadata = {
  title: "Green jobs and internships in Bangladesh",
  description: "Browse green jobs and internships in renewable energy, ESG, green construction, RMG sustainability, agriculture and development.",
};

export default function JobsPage(props: PageProps<"/jobs">) {
  return (
    <>
      <PageHeader
        title="Green jobs & internships"
        intro="Open roles across Bangladesh's green economy. Filter by sector or search by keyword, such as solar, ESG or climate."
      />
      <div className="container-page py-8">
        <Suspense fallback={<p className="text-slate-500">Loading jobs…</p>}>
          <JobList searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function JobList({ searchParams }: { searchParams: PageProps<"/jobs">["searchParams"] }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const q = typeof params.q === "string" ? params.q.trim() : "";

  const all = await getOpenJobs();
  const needle = q.toLowerCase();
  const jobs = all.filter(
    (job) =>
      (!category || job.category === category) &&
      (!needle ||
        [job.title, job.employer, job.location, job.description]
          .filter(Boolean)
          .some((field) => field!.toLowerCase().includes(needle))),
  );

  return (
    <>
      {/* Search box: a plain form, so it works even without JavaScript */}
      <form action="/jobs" className="flex flex-col gap-2 sm:flex-row">
        {category && <input type="hidden" name="category" value={category} />}
        <label htmlFor="q" className="sr-only">Search jobs</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search: solar, ESG, climate, Dhaka…" className="input sm:max-w-md" />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {/* Category filter */}
      <nav aria-label="Job categories" className="mt-4 flex flex-wrap gap-2">
        <FilterLink href={q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs"} active={!category}>All</FilterLink>
        {jobCategories.map((c) => {
          const qs = new URLSearchParams({ category: c.value, ...(q ? { q } : {}) });
          return (
            <FilterLink key={c.value} href={`/jobs?${qs}`} active={category === c.value}>
              {c.label}
            </FilterLink>
          );
        })}
      </nav>

      <p className="mt-6 text-sm text-slate-600">
        {jobs.length} {jobs.length === 1 ? "job" : "jobs"} found
      </p>
      <div className="mt-3 grid gap-4">
        {jobs.map((job) => <JobCard key={job.id} job={job} />)}
      </div>
      {jobs.length === 0 && (
        <p className="mt-4 text-slate-600">
          No jobs match yet. Try another category, or <Link href="/talent-pool" className="text-brand-700 underline">join the talent pool</Link> and
          we&apos;ll let you know.
        </p>
      )}
    </>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ${
        active ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-300 hover:bg-brand-50"
      }`}
    >
      {children}
    </Link>
  );
}
