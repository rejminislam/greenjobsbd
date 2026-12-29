import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { StatusBadge } from "@/components/StatusBadge";
import { type CurrentUser, displayName, requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/data";
import { createSupabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const roleLabel = { applicant: "Job seeker", recruiter: "Recruiter", admin: "Admin" };

export default function AccountPage(props: PageProps<"/account">) {
  return (
    <Suspense fallback={<p className="container-page py-12 text-slate-500">Loading your account…</p>}>
      <Account searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const user = await requireUser();
  const params = await searchParams;
  const { role } = user.profile;

  return (
    <>
      <section className="bg-navy-800">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-8">
          <div>
            <p className="text-sm text-teal-300">{roleLabel[role]} account</p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Hello, {displayName(user)}</h1>
            <p className="text-sm text-navy-100">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {role === "admin" && <Link href="/admin" className="btn-light">Admin dashboard</Link>}
            {role === "recruiter" && user.profile.recruiter_status === "approved" && <Link href="/employers" className="btn-light">Post a job</Link>}
            {role === "applicant" && <Link href="/jobs" className="btn-light">Find a job</Link>}
            <Link href="/account/password" className="btn border border-navy-600 text-white hover:border-teal-400 hover:text-teal-300">Change password</Link>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8">
        {params.posted === "1" && (
          <p className="rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-800">
            Thanks! Your job has been sent to our team for review. It goes live once approved, usually within 1 working day.
          </p>
        )}
        {role === "recruiter" && user.profile.recruiter_status !== "approved" && (
          <p className={`rounded-lg px-4 py-3 text-sm ${user.profile.recruiter_status === "rejected" ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200" : "bg-accent-100 text-accent-700"}`}>
            {user.profile.recruiter_status === "rejected"
              ? `Your recruiter account wasn't approved.${user.profile.review_note ? ` Note from our team: ${user.profile.review_note}` : ""} Please contact us if you think this is a mistake.`
              : "Your recruiter account is waiting for approval from our team (usually within 1 working day). Meanwhile, complete your company profile below: it helps us approve you faster."}
          </p>
        )}
        {role === "applicant" && <MyApplications user={user} />}
        {role === "recruiter" && <MyJobs user={user} />}
        <section className="card">
          <h2 className="text-lg font-semibold text-ink">{role === "recruiter" ? "Company profile" : "Your profile"}</h2>
          <p className="mb-4 text-sm text-slate-600">
            {role === "recruiter"
              ? "Shown to our team when you post jobs."
              : "Employers see this, and your CV, when you apply for a job."}
          </p>
          <ProfileForm profile={user.profile} cvUrl={await signedUrl("cvs", user.profile.cv_path)} photoUrl={await signedUrl("photos", user.profile.photo_path)} />
        </section>
      </div>
    </>
  );
}

async function signedUrl(bucket: "cvs" | "photos", path: string | null) {
  if (!path) return null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 600);
  return data?.signedUrl ?? null;
}

async function MyApplications({ user }: { user: CurrentUser }) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("applications")
    .select("id, status, created_at, job:jobs(id, title, employer)")
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false });
  const apps = (data ?? []) as unknown as { id: string; status: string; created_at: string; job: { id: string; title: string; employer: string } | null }[];

  return (
    <section className="card">
      <h2 className="text-lg font-semibold text-ink">My applications</h2>
      {apps.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">
          You haven&apos;t applied for anything yet. <Link href="/jobs" className="font-semibold text-brand-700 hover:underline">Find a green job →</Link>
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-200">
          {apps.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                {a.job ? (
                  <Link href={`/jobs/${a.job.id}`} className="font-medium text-ink hover:text-brand-700">{a.job.title}</Link>
                ) : (
                  <span className="text-slate-500">Job removed</span>
                )}
                <p className="text-xs text-slate-500">{a.job?.employer} · applied {formatDate(a.created_at)}</p>
              </div>
              <StatusBadge status={a.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function MyJobs({ user }: { user: CurrentUser }) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("jobs")
    .select("id, title, status, review_note, created_at, apply_url, applications(count)")
    .eq("posted_by", user.id)
    .order("created_at", { ascending: false });
  const jobs = (data ?? []) as unknown as {
    id: string; title: string; status: string; review_note: string | null; created_at: string;
    apply_url: string | null; applications: { count: number }[];
  }[];

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink">My job posts</h2>
        <Link href="/employers" className="btn-primary">Post a new job</Link>
      </div>
      {jobs.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">No jobs yet. Post your first one: it&apos;s free during our launch.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr><th className="py-2 pr-4">Job</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Applicants</th><th className="py-2">Posted</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-3 pr-4">
                    <span className="font-medium text-ink">{j.title}</span>
                    {j.status === "rejected" && j.review_note && <p className="text-xs text-slate-500">Note: {j.review_note}</p>}
                  </td>
                  <td className="py-3 pr-4"><StatusBadge status={j.status} /></td>
                  <td className="py-3 pr-4">
                    {j.apply_url ? (
                      <span className="text-xs text-slate-500">On your own site</span>
                    ) : (
                      <Link href={`/account/jobs/${j.id}`} className="font-semibold text-brand-700 hover:underline">
                        {j.applications[0]?.count ?? 0} · view
                      </Link>
                    )}
                  </td>
                  <td className="py-3 text-slate-600">{formatDate(j.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
