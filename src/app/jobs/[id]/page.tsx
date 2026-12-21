import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatDate, getJob, getOpenJobs } from "@/lib/data";
import { categoryLabel } from "@/lib/site";

// Pre-build pages for current jobs; new jobs are built on first visit.
export async function generateStaticParams() {
  const jobs = await getOpenJobs();
  return jobs.slice(0, 100).map((job) => ({ id: job.id }));
}

export async function generateMetadata(props: PageProps<"/jobs/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const job = await getJob(id);
  if (!job) return { title: "Job not found" };
  return {
    title: `${job.title} at ${job.employer}`,
    description: job.description?.slice(0, 160) ?? `${job.title} at ${job.employer}, ${job.location ?? "Bangladesh"}.`,
  };
}

export default function JobPage(props: PageProps<"/jobs/[id]">) {
  return (
    <div className="container-page py-10">
      <Link href="/jobs" className="text-sm font-semibold text-brand-700 hover:underline">← All jobs</Link>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading job…</p>}>
        <JobDetails params={props.params} />
      </Suspense>
    </div>
  );
}

async function JobDetails({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  return (
    <article className="mt-6 grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <span className="badge">{categoryLabel(job.category)}</span>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{job.title}</h1>
        <p className="mt-2 text-lg text-slate-700">{job.employer}</p>
        {job.description && (
          <div className="mt-6 whitespace-pre-line leading-relaxed text-slate-700">{job.description}</div>
        )}
      </div>
      <aside className="card h-fit">
        <dl className="grid gap-3 text-sm">
          <Row label="Location" value={job.location} />
          <Row label="Type" value={job.job_type} />
          <Row label="Deadline" value={formatDate(job.deadline) ?? "Open until filled"} />
          <Row label="Source" value={job.source} />
        </dl>
        <a href={job.apply_url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full py-3">
          Apply on employer&apos;s site
        </a>
        <p className="mt-3 text-xs text-slate-500">
          You&apos;ll apply directly with the employer. GreenJobsBD never asks for payment to apply.
        </p>
      </aside>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}
