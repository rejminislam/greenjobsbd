import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setApplicationStatus } from "@/app/account/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/data";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Applicants", robots: { index: false } };

const statuses = ["submitted", "reviewed", "shortlisted", "rejected", "hired"] as const;

export default function ApplicantsPage(props: PageProps<"/account/jobs/[id]">) {
  return (
    <div className="container-page py-8">
      <Link href="/account" className="text-sm font-semibold text-brand-700 hover:underline">← My account</Link>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading applicants…</p>}>
        <Applicants params={props.params} />
      </Suspense>
    </div>
  );
}

type Row = {
  id: string; status: string; cover_note: string | null; cv_path: string | null; photo_path: string | null; created_at: string;
  applicant_name: string | null; applicant_phone: string | null; applicant_email: string | null;
  applicant: Pick<Profile, "full_name" | "email" | "phone" | "university" | "field_of_study" | "graduation_year" | "linkedin_url" | "about"> | null;
};

async function Applicants({ params }: { params: PageProps<"/account/jobs/[id]">["params"] }) {
  const { id } = await params;
  await requireUser(["recruiter", "admin"], `/account/jobs/${id}`);
  const supabase = await createSupabaseServer();

  // The security rules only return this job if it's yours (or you're an admin).
  const { data: job } = await supabase.from("jobs").select("id, title, status").eq("id", id).maybeSingle();
  if (!job) notFound();

  const { data } = await supabase
    .from("applications")
    .select("id, status, cover_note, cv_path, photo_path, created_at, applicant_name, applicant_phone, applicant_email, applicant:profiles(full_name, email, phone, university, field_of_study, graduation_year, linkedin_url, about)")
    .eq("job_id", id)
    .order("created_at", { ascending: false });
  const apps = (data ?? []) as unknown as Row[];

  // Short-lived private links to each CV (valid 10 minutes)
  const paths = apps.map((a) => a.cv_path).filter((p): p is string => Boolean(p));
  const { data: signed } = paths.length
    ? await supabase.storage.from("cvs").createSignedUrls(paths, 600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const cvUrl = new Map((signed ?? []).map((s) => [s.path, s.signedUrl ?? undefined]));
  const photoPaths = apps.map((a) => a.photo_path).filter((p): p is string => Boolean(p));
  const { data: photoSigned } = photoPaths.length
    ? await supabase.storage.from("photos").createSignedUrls(photoPaths, 600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const photoUrl = new Map((photoSigned ?? []).map((s) => [s.path, s.signedUrl ?? undefined]));

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-ink">{job.title}</h1>
        <StatusBadge status={job.status} />
      </div>
      <p className="text-slate-600">{apps.length} {apps.length === 1 ? "applicant" : "applicants"}</p>

      <div className="mt-6 grid gap-4">
        {apps.map((a) => (
          <article key={a.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex gap-4">
                {a.photo_path && photoUrl.get(a.photo_path) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl.get(a.photo_path)} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy-50 text-lg font-bold text-navy-700">
                    {(a.applicant_name ?? a.applicant?.full_name ?? "?").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                <h2 className="text-lg font-semibold text-ink">{a.applicant_name ?? a.applicant?.full_name ?? "Applicant"}</h2>
                <p className="text-sm text-slate-600">
                  {(a.applicant_phone ?? a.applicant?.phone) && <a href={`tel:${a.applicant_phone ?? a.applicant?.phone}`} className="hover:underline">{a.applicant_phone ?? a.applicant?.phone}</a>}
                  {(a.applicant_email ?? a.applicant?.email) && (
                    <> · <a href={`mailto:${a.applicant_email ?? a.applicant?.email}`} className="hover:underline">{a.applicant_email ?? a.applicant?.email}</a></>
                  )}
                </p>
                <p className="text-sm text-slate-600">
                  {[a.applicant?.field_of_study, a.applicant?.university, a.applicant?.graduation_year].filter(Boolean).join(" · ")}
                </p>
                <p className="text-xs text-slate-500">Applied {formatDate(a.created_at)}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={a.status} />
                <form key={a.status} action={setApplicationStatus.bind(null, a.id)} className="flex gap-2">
                  <label className="sr-only" htmlFor={`s-${a.id}`}>Status</label>
                  <select id={`s-${a.id}`} name="status" defaultValue={a.status} className="input py-1">
                    {statuses.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
                  </select>
                  <button className="btn-secondary py-1">Update</button>
                </form>
              </div>
            </div>
            {a.cover_note && (
              <div className="mt-3 rounded-lg bg-navy-50 p-3 text-sm text-slate-700">
                <p className="mb-1 text-xs font-semibold uppercase text-slate-500">Cover letter</p>
                <p className="whitespace-pre-line">{a.cover_note}</p>
              </div>
            )}
            {a.applicant?.about && (
              <details className="mt-2 text-sm text-slate-700">
                <summary className="cursor-pointer text-slate-500">About them</summary>
                <p className="mt-1 whitespace-pre-line">{a.applicant.about}</p>
              </details>
            )}
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {a.cv_path && cvUrl.get(a.cv_path) && (
                <a href={cvUrl.get(a.cv_path)} target="_blank" rel="noopener noreferrer" className="btn-primary py-1.5">Open CV</a>
              )}
              {a.applicant?.linkedin_url && (
                <a href={a.applicant.linkedin_url} target="_blank" rel="noopener noreferrer" className="btn-secondary py-1.5">LinkedIn</a>
              )}
            </div>
          </article>
        ))}
        {apps.length === 0 && <p className="text-slate-600">No applications yet. We&apos;ll list them here as they arrive.</p>}
      </div>
    </>
  );
}
