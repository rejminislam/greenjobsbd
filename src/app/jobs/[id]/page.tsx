import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApplyForm } from "@/components/ApplyForm";
import { CompanyAvatar } from "@/components/CompanyAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServer } from "@/lib/supabase-server";
import { JobCard, JobFlags } from "@/components/JobCard";
import { formatDate, getJob, getOpenJobs, getSimilarJobs } from "@/lib/data";
import { categoryLabel, site } from "@/lib/site";
import type { Job } from "@/lib/types";

// Pre-build pages for current jobs; new jobs are built on first visit.
// Next.js needs at least one entry here at build time. If there are no open
// jobs yet (or the database can't be reached), we return a placeholder id,
// which getJob() doesn't find, so that page simply shows "not found".
export async function generateStaticParams() {
  const jobs = await getOpenJobs();
  if (jobs.length === 0) return [{ id: "no-jobs-yet" }];
  return jobs.slice(0, 100).map((job) => ({ id: job.id }));
}

export async function generateMetadata(props: PageProps<"/jobs/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const job = await getJob(id);
  if (!job) return { title: "Job not found" };
  const description =
    job.description?.slice(0, 160) ?? `${job.title} at ${job.employer}, ${job.location ?? "Bangladesh"}.`;
  return {
    title: `${job.title} at ${job.employer}`,
    description,
    openGraph: { title: `${job.title} at ${job.employer}`, description },
  };
}

export default function JobPage(props: PageProps<"/jobs/[id]">) {
  return (
    <Suspense fallback={<p className="container-page py-10 text-slate-500">Loading job…</p>}>
      <JobDetails params={props.params} />
    </Suspense>
  );
}

async function JobDetails({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();
  const similar = await getSimilarJobs(job);

  return (
    <>
      <JobPostingSchema job={job} />
      <section className="border-b border-slate-200 bg-navy-50">
        <div className="container-page py-8">
          <Link href="/jobs" className="text-sm font-semibold text-brand-700 hover:underline">← All jobs</Link>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <CompanyAvatar name={job.employer} size="lg" />
            <div className="flex-1">
              <p className="text-slate-600">{job.employer}</p>
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">{job.title}</h1>
              <p className="text-slate-600">{job.location ?? "Bangladesh"}</p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <JobFlags job={job} />
              <ApplyButton job={job} />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-3">
        <article className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-ink">About the role</h2>
          {job.description ? (
            <div className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{job.description}</div>
          ) : (
            <p className="mt-3 text-slate-600">See the full description on the employer&apos;s site.</p>
          )}
          {!job.apply_url && (
            <section id="apply" className="card mt-8 scroll-mt-24">
              <h2 className="text-lg font-semibold text-ink">Apply for this job</h2>
              <div className="mt-4">
                <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
                  <ApplyArea jobId={job.id} />
                </Suspense>
              </div>
            </section>
          )}
        </article>

        <aside className="card h-fit">
          <h2 className="font-semibold text-ink">Job overview</h2>
          <dl className="mt-3 grid gap-3 text-sm">
            <Row label="Sector" value={categoryLabel(job.category)} />
            <Row label="Job type" value={job.job_type} />
            <Row label="Experience" value={job.experience_level ? `${job.experience_level} level` : null} />
            <Row label="Salary" value={job.salary ?? "Not stated"} />
            <Row label="Location" value={job.location} />
            <Row label="Apply by" value={formatDate(job.deadline) ?? "Open until filled"} />
            <Row label="Posted" value={formatDate(job.created_at)} />
            <Row label="Source" value={job.source} />
          </dl>
          <ApplyButton job={job} full />
          <p className="mt-3 text-xs text-slate-500">
            {job.apply_url ? "You apply directly with the employer. " : ""}{site.name} never asks for payment to apply.
          </p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="container-page pb-4">
          <h2 className="text-xl font-bold text-ink">Similar green jobs</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {similar.map((j) => <JobCard key={j.id} job={j} />)}
          </div>
        </section>
      )}
    </>
  );
}

function ApplyButton({ job, full = false }: { job: Job; full?: boolean }) {
  if (!job.apply_url) {
    return (
      <a href="#apply" className={`btn-primary py-3 ${full ? "mt-5 w-full" : "px-6"}`}>
        Apply now
      </a>
    );
  }
  return (
    <a
      href={job.apply_url}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-primary py-3 ${full ? "mt-5 w-full" : "px-6"}`}
    >
      Apply on employer&apos;s site ↗
    </a>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

/**
 * Structured data so the job can appear in Google's job search results.
 * https://developers.google.com/search/docs/appearance/structured-data/job-posting
 */
function JobPostingSchema({ job }: { job: Job }) {
  const employmentType: Record<string, string> = {
    "Full-time": "FULL_TIME", "Part-time": "PART_TIME", Internship: "INTERN",
    Contract: "CONTRACTOR", Volunteer: "VOLUNTEER",
  };
  const remote = job.location?.toLowerCase().includes("remote");
  const data = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: (job.description ?? `${job.title} at ${job.employer}.`).replace(/\n/g, "<br>"),
    datePosted: job.created_at.slice(0, 10),
    ...(job.deadline && { validThrough: `${job.deadline}T23:59:59+06:00` }),
    ...(job.job_type && employmentType[job.job_type] && { employmentType: employmentType[job.job_type] }),
    hiringOrganization: { "@type": "Organization", name: job.employer },
    ...(remote
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "Bangladesh" } }
      : {
          jobLocation: {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressLocality: job.location ?? undefined, addressCountry: "BD" },
          },
        }),
    directApply: !job.apply_url,
    url: `${site.url}/jobs/${job.id}`,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Shows the right thing for whoever is looking: log-in prompt, the form, or "already applied". */
async function ApplyArea({ jobId }: { jobId: string }) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div>
        <p className="text-sm text-slate-700">Create a free account to apply. It takes a minute, and you can reuse your CV for other jobs.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/signup`} className="btn-primary">Sign up to apply</Link>
          <Link href={`/login?next=/jobs/${jobId}%23apply`} className="btn-secondary">Log in</Link>
        </div>
      </div>
    );
  }
  if (user.profile.role !== "applicant") {
    return <p className="text-sm text-slate-600">You&apos;re signed in as a {user.profile.role}. Only job seeker accounts can apply.</p>;
  }
  const supabase = await createSupabaseServer();
  const { data: existing } = await supabase
    .from("applications").select("status, created_at").eq("job_id", jobId).eq("applicant_id", user.id).maybeSingle();
  if (existing) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
        You applied on {formatDate(existing.created_at)}. Status: <StatusBadge status={existing.status} />
        <Link href="/account" className="font-semibold text-brand-700 hover:underline">My applications →</Link>
      </p>
    );
  }
  return (
    <ApplyForm
      jobId={jobId}
      defaults={{
        name: user.profile.full_name ?? "",
        phone: user.profile.phone ?? "",
        email: user.email,
        hasCv: Boolean(user.profile.cv_path),
        hasPhoto: Boolean(user.profile.photo_path),
      }}
    />
  );
}
