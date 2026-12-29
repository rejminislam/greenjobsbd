import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { reviewJob, reviewRecruiter, setRole } from "@/app/account/actions";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/data";
import { buildDigest, type Digest } from "@/lib/digest";
import { categoryLabel } from "@/lib/site";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false } };

const tabs = [
  { id: "jobs", label: "Approvals" },
  { id: "accounts", label: "Accounts" },
  { id: "inbox", label: "Messages & sign-ups" },
  { id: "summary", label: "Summaries" },
];

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="container-page py-12 text-slate-500">Loading dashboard…</p>}>
      <Dashboard searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireUser(["admin"], "/admin");
  const params = await searchParams;
  const tab = tabs.some((t) => t.id === params.tab) ? String(params.tab) : "jobs";
  const supabase = await createSupabaseServer();

  const count = async (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const [pendingJobs, pendingRecruiters, live, recruiters, applicants, applications] = await Promise.all([
    count("jobs", ["status", "pending"]),
    count("profiles", ["recruiter_status", "pending"]),
    count("jobs", ["status", "approved"]),
    count("profiles", ["role", "recruiter"]),
    count("profiles", ["role", "applicant"]),
    count("applications"),
  ]);

  return (
    <>
      <section className="bg-navy-800">
        <div className="container-page py-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Admin dashboard</h1>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["Jobs to approve", pendingJobs], ["Recruiters to approve", pendingRecruiters], ["Live jobs", live], ["Recruiters", recruiters],
              ["Job seekers", applicants], ["Applications", applications],
            ].map(([label, n]) => (
              <div key={label} className="rounded-lg bg-navy-900/60 p-4">
                <dt className="text-xs text-navy-200">{label}</dt>
                <dd className="text-2xl font-bold text-white">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="container-page py-6">
        <nav className="flex flex-wrap gap-2" aria-label="Dashboard sections">
          {tabs.map((t) => (
            <Link key={t.id} href={`/admin?tab=${t.id}`} aria-current={tab === t.id ? "page" : undefined}
              className={tab === t.id ? "btn-primary" : "btn-secondary"}>
              {t.label}{t.id === "jobs" && pendingJobs + pendingRecruiters > 0 ? ` (${pendingJobs + pendingRecruiters})` : ""}
            </Link>
          ))}
        </nav>
        <div className="mt-6">
          {tab === "jobs" && <JobsTab />}
          {tab === "accounts" && <AccountsTab role={typeof params.role === "string" ? params.role : ""} />}
          {tab === "inbox" && <InboxTab />}
          {tab === "summary" && <SummaryTab />}
        </div>
      </div>
    </>
  );
}

type JobRow = {
  id: string; title: string; employer: string; category: string; job_type: string | null; location: string | null;
  salary: string | null; description: string | null; apply_url: string | null; deadline: string | null;
  status: string; review_note: string | null; created_at: string;
  recruiter: Pick<Profile, "full_name" | "email" | "phone" | "company_name" | "company_website" | "designation"> | null;
};

async function JobsTab() {
  const supabase = await createSupabaseServer();
  const fields = "id, title, employer, category, job_type, location, salary, description, apply_url, deadline, status, review_note, created_at, recruiter:profiles!jobs_posted_by_fkey(full_name, email, phone, company_name, company_website, designation)";
  const [{ data: pendingData }, { data: recentData }] = await Promise.all([
    supabase.from("jobs").select(fields).eq("status", "pending").order("created_at"),
    supabase.from("jobs").select(fields).neq("status", "pending").not("posted_by", "is", null)
      .order("reviewed_at", { ascending: false, nullsFirst: false }).limit(20),
  ]);
  const pending = (pendingData ?? []) as unknown as JobRow[];
  const recent = (recentData ?? []) as unknown as JobRow[];

  return (
    <div className="grid gap-8">
      <RecruiterApprovals />
      <section>
        <h2 className="text-xl font-bold text-ink">Jobs waiting for review</h2>
        {pending.length === 0 && <p className="mt-2 text-slate-600">Nothing to review right now.</p>}
        <div className="mt-4 grid gap-4">
          {pending.map((j) => (
            <article key={j.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-ink">{j.title}</h3>
                  <p className="text-sm text-slate-600">
                    {j.employer} · {categoryLabel(j.category)}{j.job_type ? ` · ${j.job_type}` : ""}{j.location ? ` · ${j.location}` : ""}
                  </p>
                  <p className="text-sm text-slate-600">
                    {j.salary ? `Salary: ${j.salary} · ` : ""}{j.deadline ? `Apply by ${formatDate(j.deadline)} · ` : ""}
                    {j.apply_url ? <>Applies via <a href={j.apply_url} className="underline" target="_blank" rel="noopener noreferrer">{j.apply_url}</a></> : "Applies on GreenJobsBD"}
                  </p>
                </div>
                <p className="text-xs text-slate-500">Sent {formatDate(j.created_at)}</p>
              </div>
              {j.recruiter && (
                <p className="mt-3 rounded-lg bg-navy-50 px-3 py-2 text-sm text-slate-700">
                  Posted by <strong>{j.recruiter.full_name}</strong>{j.recruiter.designation ? `, ${j.recruiter.designation}` : ""} at{" "}
                  <strong>{j.recruiter.company_name}</strong> · {j.recruiter.email}{j.recruiter.phone ? ` · ${j.recruiter.phone}` : ""}
                  {j.recruiter.company_website && <> · <a href={j.recruiter.company_website} target="_blank" rel="noopener noreferrer" className="underline">website</a></>}
                </p>
              )}
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-semibold text-brand-700">Read the description</summary>
                <p className="mt-2 whitespace-pre-line text-slate-700">{j.description}</p>
              </details>
              <form action={reviewJob.bind(null, j.id)} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <label htmlFor={`note-${j.id}`} className="sr-only">Note to recruiter</label>
                <input id={`note-${j.id}`} name="review_note" placeholder="Note to recruiter (optional, shown if not approved)" className="input sm:flex-1" />
                <button name="decision" value="approve" className="btn-primary">Approve &amp; publish</button>
                <button name="decision" value="reject" className="btn border border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950">Don&apos;t approve</button>
              </form>
            </article>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-ink">Recently reviewed</h2>
          <ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-surface">
            {recent.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span><Link href={`/account/jobs/${j.id}`} className="font-medium text-ink hover:text-brand-700">{j.title}</Link> · {j.employer}</span>
                <span className="flex items-center gap-2">
                  <StatusBadge status={j.status} />
                  {j.status === "rejected" && (
                    <form action={reviewJob.bind(null, j.id)}><button name="decision" value="approve" className="text-xs text-brand-700 underline">Approve instead</button></form>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

async function AccountsTab({ role }: { role: string }) {
  const supabase = await createSupabaseServer();
  let q = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200);
  if (["applicant", "recruiter", "admin"].includes(role)) q = q.eq("role", role);
  const { data } = await q;
  const people = (data ?? []) as Profile[];

  const cvPaths = people.map((p) => p.cv_path).filter((p): p is string => Boolean(p));
  const { data: signed } = cvPaths.length
    ? await supabase.storage.from("cvs").createSignedUrls(cvPaths, 600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const cvUrl = new Map((signed ?? []).map((s) => [s.path, s.signedUrl ?? undefined]));

  return (
    <section>
      <div className="flex flex-wrap gap-2 text-sm">
        {[["", "Everyone"], ["recruiter", "Recruiters"], ["applicant", "Job seekers"], ["admin", "Admins"]].map(([value, label]) => (
          <Link key={value} href={`/admin?tab=accounts${value ? `&role=${value}` : ""}`}
            className={`rounded-full px-3 py-1 ring-1 ${role === value ? "bg-navy-800 text-white ring-navy-800" : "ring-slate-300 hover:bg-teal-50"}`}>
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-4 grid gap-3">
        {people.map((p) => (
          <details key={p.id} className="card p-4">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
              <span>
                <span className="font-semibold text-ink">{p.full_name || p.email}</span>
                <span className="text-sm text-slate-600"> · {p.role === "recruiter" ? p.company_name : p.email}</span>
              </span>
              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="badge bg-navy-50 text-navy-700">{p.role}</span>
                {p.role === "recruiter" && p.recruiter_status && <span className="badge bg-teal-50 text-teal-700">{p.recruiter_status}</span>}
                joined {formatDate(p.created_at)}
              </span>
            </summary>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {([
                ["Email", p.email], ["Phone", p.phone], ["Company", p.company_name], ["Designation", p.designation],
                ["Website", p.company_website], ["University", p.university], ["Field of study", p.field_of_study],
                ["Graduation year", p.graduation_year?.toString() ?? null], ["LinkedIn", p.linkedin_url], ["About", p.about],
              ] as [string, string | null][]).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex gap-2"><dt className="text-slate-500">{k}:</dt><dd className="break-all text-slate-800">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {p.cv_path && cvUrl.get(p.cv_path) && (
                <a href={cvUrl.get(p.cv_path)} target="_blank" rel="noopener noreferrer" className="btn-secondary py-1">Open CV</a>
              )}
              {p.role !== "admin" && (
                <form key={p.role} action={setRole.bind(null, p.id)} className="flex items-center gap-2 text-sm">
                  <label htmlFor={`role-${p.id}`} className="text-slate-600">Account type</label>
                  <select id={`role-${p.id}`} name="role" defaultValue={p.role} className="input w-auto py-1">
                    <option value="applicant">Job seeker</option>
                    <option value="recruiter">Recruiter</option>
                  </select>
                  <button className="btn-secondary py-1">Change</button>
                </form>
              )}
            </div>
          </details>
        ))}
        {people.length === 0 && <p className="text-slate-600">No accounts yet.</p>}
      </div>
    </section>
  );
}

async function InboxTab() {
  const supabase = await createSupabaseServer();
  const [{ data: messages }, { data: pool }, { count: subscribers }] = await Promise.all([
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("signups").select("full_name, email, university, field_of_study, interests, created_at").order("created_at", { ascending: false }).limit(50),
    supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
  ]);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section>
        <h2 className="text-xl font-bold text-ink">Contact messages</h2>
        <div className="mt-3 grid gap-3">
          {(messages ?? []).map((m) => (
            <article key={m.id} className="card p-4 text-sm">
              <p className="font-semibold text-ink">{m.topic} · {m.name}{m.organisation ? ` (${m.organisation})` : ""}</p>
              <p className="text-xs text-slate-500"><a href={`mailto:${m.email}`} className="underline">{m.email}</a> · {formatDate(m.created_at)}</p>
              <p className="mt-2 whitespace-pre-line text-slate-700">{m.message}</p>
            </article>
          ))}
          {!messages?.length && <p className="text-slate-600">No messages yet.</p>}
        </div>
      </section>
      <section>
        <h2 className="text-xl font-bold text-ink">Talent pool sign-ups</h2>
        <p className="text-sm text-slate-600">Newsletter subscribers: <strong>{subscribers ?? 0}</strong> (full list in Supabase).</p>
        <ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-surface text-sm">
          {(pool ?? []).map((s) => (
            <li key={s.email} className="px-4 py-3">
              <p className="font-medium text-ink">{s.full_name} · <a href={`mailto:${s.email}`} className="underline">{s.email}</a></p>
              <p className="text-xs text-slate-500">{[s.field_of_study, s.university].filter(Boolean).join(" · ")} · {formatDate(s.created_at)}</p>
            </li>
          ))}
          {!pool?.length && <li className="px-4 py-3 text-slate-600">No sign-ups yet.</li>}
        </ul>
      </section>
    </div>
  );
}

async function RecruiterApprovals() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("profiles").select("*").eq("role", "recruiter").eq("recruiter_status", "pending").order("created_at");
  const recruiters = (data ?? []) as Profile[];

  return (
    <section>
      <h2 className="text-xl font-bold text-ink">Recruiter accounts waiting for approval</h2>
      {recruiters.length === 0 && <p className="mt-2 text-slate-600">No recruiters waiting.</p>}
      <div className="mt-4 grid gap-4">
        {recruiters.map((r) => (
          <article key={r.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-ink">{r.company_name ?? "No company name"}</h3>
                <p className="text-sm text-slate-600">
                  {r.full_name}{r.designation ? `, ${r.designation}` : ""} · <a href={`mailto:${r.email}`} className="underline">{r.email}</a>
                  {r.phone ? ` · ${r.phone}` : ""}
                </p>
                {r.company_website && (
                  <a href={r.company_website} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-700 underline">{r.company_website}</a>
                )}
              </div>
              <p className="text-xs text-slate-500">Signed up {formatDate(r.created_at)}</p>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Tip: check that the email domain matches the company website, and that the company is a real green employer.
            </p>
            <form action={reviewRecruiter.bind(null, r.id)} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor={`rnote-${r.id}`} className="sr-only">Note to recruiter</label>
              <input id={`rnote-${r.id}`} name="review_note" placeholder="Note (optional, shown to them if not approved)" className="input sm:flex-1" />
              <button name="decision" value="approve" className="btn-primary">Approve recruiter</button>
              <button name="decision" value="reject" className="btn border border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950">Don&apos;t approve</button>
            </form>
          </article>
        ))}
      </div>
    </section>
  );
}

async function SummaryTab() {
  const supabase = await createSupabaseServer();
  const [summary, requests] = await Promise.all([buildDigest(supabase, "summary"), buildDigest(supabase, "requests")]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <DigestCard title="Site summary: last 12 hours" digest={summary} />
      <DigestCard title="Requests waiting for review" digest={requests} />
      <p className="text-sm text-slate-600 lg:col-span-2">
        These are the same summaries the admin team will get by email (every 12 and 6 hours) once an email service is connected.
      </p>
    </div>
  );
}

function DigestCard({ title, digest }: { title: string; digest: Digest }) {
  return (
    <section className="card">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <ul className="mt-3 divide-y divide-slate-200 text-sm">
        {digest.items.map((i) => (
          <li key={i.label} className="py-2">
            <div className="flex justify-between"><span className="text-slate-700">{i.label}</span><strong className="text-ink">{i.count}</strong></div>
            {i.detail && i.detail.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-xs text-slate-500">{i.detail.map((d) => <li key={d}>{d}</li>)}</ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
