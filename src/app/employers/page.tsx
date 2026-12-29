import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobSubmitForm } from "@/components/JobSubmitForm";
import { PageHeader } from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "For employers: post a green job",
  description: "Post green jobs and internships on GreenJobsBD for free during our launch, and reach green-ready talent across Bangladesh.",
};

const steps = [
  { n: "1", title: "Create a recruiter account", text: "Free. Then fill in the job form (about 5 minutes)." },
  { n: "2", title: "We review it", text: "Our team checks every job within 1 working day." },
  { n: "3", title: "Meet applicants", text: "Your job goes live and you see everyone who applies in your account." },
];

export default function EmployersPage() {
  return (
    <>
      <PageHeader
        title="Post a green job"
        intro="Reach students and graduates who want to build careers in Bangladesh's green economy. Posting is free during our launch period."
      />
      <div className="container-page py-10">
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="card flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700">{s.n}</span>
              <div>
                <h2 className="font-semibold text-ink">{s.title}</h2>
                <p className="text-sm text-slate-600">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <section className="card lg:col-span-2">
            <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
              <PostingArea />
            </Suspense>
          </section>
          <aside className="space-y-4 text-sm text-slate-700">
            <div className="card bg-brand-50">
              <h2 className="font-semibold text-ink">What counts as a green job?</h2>
              <p className="mt-2">Roles in green sectors, roles whose main tasks reduce environmental harm (such as ESG, compliance or energy efficiency), and roles on climate or environment programmes.</p>
              <Link href="/about#green-job-definition" className="mt-2 inline-block font-semibold text-brand-700 hover:underline">Our full definition →</Link>
            </div>
            <div className="card">
              <h2 className="font-semibold text-ink">Hiring for several roles?</h2>
              <p className="mt-2">We also help with green hiring and team training.</p>
              <Link href="/work-with-us" className="mt-2 inline-block font-semibold text-brand-700 hover:underline">Work with us →</Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

async function PostingArea() {
  const user = await getCurrentUser();

  if (user?.profile.role === "recruiter" && user.profile.recruiter_status !== "approved") {
    return (
      <div>
        <h2 className="text-lg font-semibold text-ink">
          {user.profile.recruiter_status === "rejected" ? "Your recruiter account wasn't approved" : "Your account is waiting for approval"}
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          {user.profile.recruiter_status === "rejected"
            ? "Please contact us if you think this is a mistake."
            : "Our team checks every recruiter account before it can post jobs, usually within 1 working day. Make sure your company profile is complete."}
        </p>
        <Link href="/account" className="btn-secondary mt-4">Go to my account</Link>
      </div>
    );
  }
  if (user?.profile.role === "recruiter" || user?.profile.role === "admin") {
    return <JobSubmitForm company={user.profile.company_name} />;
  }
  if (user) {
    return (
      <div>
        <h2 className="text-lg font-semibold text-ink">You&apos;re signed in as a job seeker</h2>
        <p className="mt-2 text-sm text-slate-700">
          To post jobs, create a separate recruiter account with your work email, or ask our team to switch this account.
        </p>
        <Link href="/work-with-us" className="btn-secondary mt-4">Contact the team</Link>
      </div>
    );
  }
  return (
    <div>
      <h2 className="text-lg font-semibold text-ink">Create a free recruiter account to post jobs</h2>
      <p className="mt-2 text-sm text-slate-700">
        With an account you can post jobs, follow their review, and see everyone who applies, with their CVs, in one place.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/signup?as=recruiter" className="btn-primary px-6 py-3">Sign up as a recruiter</Link>
        <Link href="/login?next=/employers" className="btn-secondary px-6 py-3">Log in</Link>
      </div>
    </div>
  );
}
