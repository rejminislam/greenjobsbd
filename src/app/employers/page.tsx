import type { Metadata } from "next";
import Link from "next/link";
import { JobSubmitForm } from "@/components/JobSubmitForm";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "For employers: post a green job",
  description: "Post green jobs and internships on GreenJobsBD for free during our launch, and reach green-ready talent across Bangladesh.",
};

const steps = [
  { n: "1", title: "Submit your job", text: "Fill in the form. It takes about 5 minutes." },
  { n: "2", title: "We review it", text: "Our team checks every job within 1 working day." },
  { n: "3", title: "It goes live", text: "Your job appears on GreenJobsBD and in our weekly email." },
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
                <h2 className="font-semibold text-navy-800">{s.title}</h2>
                <p className="text-sm text-slate-600">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <section className="card lg:col-span-2">
            <JobSubmitForm />
          </section>
          <aside className="space-y-4 text-sm text-slate-700">
            <div className="card bg-brand-50">
              <h2 className="font-semibold text-navy-800">What counts as a green job?</h2>
              <p className="mt-2">Roles in green sectors, roles whose main tasks reduce environmental harm (such as ESG, compliance or energy efficiency), and roles on climate or environment programmes.</p>
              <Link href="/about#green-job-definition" className="mt-2 inline-block font-semibold text-brand-700 hover:underline">Our full definition →</Link>
            </div>
            <div className="card">
              <h2 className="font-semibold text-navy-800">Hiring for several roles?</h2>
              <p className="mt-2">We also help with green hiring and team training.</p>
              <Link href="/work-with-us" className="mt-2 inline-block font-semibold text-brand-700 hover:underline">Work with us →</Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
