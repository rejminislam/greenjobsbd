import Link from "next/link";
import { formatDate } from "@/lib/data";
import { categoryLabel } from "@/lib/site";
import type { JobWithFlags } from "@/lib/types";
import { CompanyAvatar } from "./CompanyAvatar";

export function JobCard({ job }: { job: JobWithFlags }) {
  return (
    <article className="card relative flex gap-4 transition hover:border-brand-300 hover:shadow-md">
      <CompanyAvatar name={job.employer} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">{job.employer}</p>
            <h3 className="text-lg font-semibold leading-snug text-navy-800">
              {/* The ::after makes the whole card clickable */}
              <Link href={`/jobs/${job.id}`} className="after:absolute after:inset-0 hover:text-brand-700">
                {job.title}
              </Link>
            </h3>
            <p className="text-sm text-slate-600">{job.location ?? "Bangladesh"}</p>
          </div>
          <JobFlags job={job} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="badge">{categoryLabel(job.category)}</span>
          {job.job_type && <span className="badge bg-navy-50 text-navy-700">{job.job_type}</span>}
          {job.salary && <span className="badge bg-teal-50 text-teal-700">{job.salary}</span>}
          {job.deadline && (
            <span className="ml-auto text-xs text-slate-500">Apply by {formatDate(job.deadline)}</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function JobFlags({ job }: { job: JobWithFlags }) {
  if (!job.is_new && !job.closing_soon) return null;
  return (
    <div className="flex gap-1">
      {job.is_new && <span className="badge bg-brand-600 text-white">New</span>}
      {job.closing_soon && <span className="badge bg-accent-100 text-accent-700">Closing soon</span>}
    </div>
  );
}
