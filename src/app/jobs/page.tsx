import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FiltersPanel } from "@/components/FiltersPanel";
import { JobCard } from "@/components/JobCard";
import { JobSearchBar } from "@/components/JobSearchBar";
import { getOpenJobs } from "@/lib/data";
import { experienceLevels, jobCategories, jobTypes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Green jobs and internships in Bangladesh",
  description:
    "Search green jobs and internships in renewable energy, ESG, green construction, RMG sustainability, agriculture and development across Bangladesh.",
};

type Search = PageProps<"/jobs">["searchParams"];

export default function JobsPage(props: PageProps<"/jobs">) {
  return (
    <Suspense fallback={<JobsShell />}>
      <JobResults searchParams={props.searchParams} />
    </Suspense>
  );
}

function JobsShell() {
  return (
    <>
      <section className="bg-navy-800 py-8"><div className="container-page"><JobSearchBar /></div></section>
      <p className="container-page py-8 text-slate-500">Loading jobs…</p>
    </>
  );
}

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

async function JobResults({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const f = {
    q: one(params.q),
    location: one(params.location),
    category: one(params.category),
    type: one(params.type),
    level: one(params.level),
    sort: one(params.sort) || "newest",
  };

  const all = await getOpenJobs();
  const q = f.q.toLowerCase();
  const loc = f.location.toLowerCase();
  const jobs = all
    .filter((job) => !f.category || job.category === f.category)
    .filter((job) => !f.type || job.job_type === f.type)
    .filter((job) => !f.level || job.experience_level === f.level)
    .filter((job) => !loc || (job.location ?? "").toLowerCase().includes(loc))
    .filter(
      (job) =>
        !q ||
        [job.title, job.employer, job.description, job.source]
          .filter(Boolean)
          .some((field) => field!.toLowerCase().includes(q)),
    )
    .sort((a, b) =>
      f.sort === "deadline"
        ? (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999")
        : b.created_at.localeCompare(a.created_at),
    );

  const anyFilter = f.q || f.location || f.category || f.type || f.level;

  return (
    <>
      <section className="bg-navy-800 py-8">
        <div className="container-page">
          <h1 className="mb-4 text-2xl font-bold text-white sm:text-3xl">Green jobs & internships</h1>
          <JobSearchBar q={f.q} location={f.location} />
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
        {/* Filters: a GET form, so every filter is part of the link and can be shared */}
        <aside>
          <FiltersPanel activeCount={[f.category, f.type, f.level].filter(Boolean).length}>
          <form action="/jobs" className="card grid gap-4 lg:sticky lg:top-24">
            <input type="hidden" name="q" value={f.q} />
            <input type="hidden" name="location" value={f.location} />
            <Select label="Sector" name="category" value={f.category} options={jobCategories.map((c) => [c.value, c.label])} />
            <Select label="Job type" name="type" value={f.type} options={jobTypes.map((t) => [t, t])} />
            <Select label="Experience" name="level" value={f.level} options={experienceLevels.map((l) => [l, `${l} level`])} />
            <Select label="Sort by" name="sort" value={f.sort} options={[["newest", "Most recent"], ["deadline", "Closing soonest"]]} noAny />
            <button type="submit" className="btn-primary">Apply filters</button>
            {anyFilter && <Link href="/jobs" className="text-center text-sm text-brand-700 hover:underline">Clear all</Link>}
          </form>
          </FiltersPanel>
        </aside>

        <div>
          <p className="text-sm text-slate-600">
            <strong className="text-navy-800">{jobs.length}</strong> green {jobs.length === 1 ? "job" : "jobs"}
            {f.q && <> for &ldquo;{f.q}&rdquo;</>}
            {f.location && <> in {f.location}</>}
          </p>
          <div className="mt-4 grid gap-4">
            {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
          {jobs.length === 0 && (
            <div className="card mt-4 text-slate-700">
              <p className="font-semibold text-navy-800">No jobs match these filters yet.</p>
              <p className="mt-1 text-sm">
                Try fewer filters or a broader keyword such as &ldquo;solar&rdquo;, &ldquo;ESG&rdquo; or &ldquo;climate&rdquo;. Or{" "}
                <Link href="/talent-pool" className="text-brand-700 underline">join the talent pool</Link> and we&apos;ll tell you when
                something comes up.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Select({
  label, name, value, options, noAny = false,
}: { label: string; name: string; value: string; options: string[][]; noAny?: boolean }) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <select id={`f-${name}`} name={name} defaultValue={value} className="input">
        {!noAny && <option value="">Any</option>}
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
