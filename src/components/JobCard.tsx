import Link from "next/link";
import { formatDate } from "@/lib/data";
import { categoryLabel } from "@/lib/site";
import type { Job } from "@/lib/types";

export function JobCard({ job }: { job: Job }) {
  return (
    <article className="card flex flex-col gap-3 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-lg font-semibold text-slate-900">
          <Link href={`/jobs/${job.id}`} className="hover:text-brand-700">
            {job.title}
          </Link>
        </h3>
        <p className="text-sm text-slate-600">
          {job.employer}
          {job.location ? ` · ${job.location}` : ""}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="badge">{categoryLabel(job.category)}</span>
          {job.job_type && <span className="badge bg-slate-100 text-slate-700">{job.job_type}</span>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
        {job.deadline && (
          <p className="text-xs text-slate-500">Deadline: {formatDate(job.deadline)}</p>
        )}
        <Link href={`/jobs/${job.id}`} className="btn-secondary">
          View job
        </Link>
      </div>
    </article>
  );
}
