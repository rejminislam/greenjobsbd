import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { DemoBanner } from "@/components/DemoBanner";
import { PageHeader } from "@/components/PageHeader";
import { jobCategories, jobTypes } from "@/lib/site";

export const metadata: Metadata = {
  title: "For employers: post green jobs",
  description: "Post green jobs and internships on GreenJobsBD and reach green-ready talent in Bangladesh.",
};

export default function EmployersPage() {
  return (
    <>
      <DemoBanner what="Self-service job posting" />
      <PageHeader title="For employers" intro="Reach students and graduates who want to build careers in Bangladesh's green economy. Posting is free during our launch period." />
      <div className="container-page grid gap-12 py-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold text-slate-900">Preview: post a job</h2>
          <p className="mt-1 text-sm text-slate-600">This form is a preview. Until it goes live, send us your job with the form on the right and we&apos;ll post it for you.</p>
          <fieldset disabled className="mt-5 grid gap-4 opacity-70">
            <div><label className="label">Job title</label><input className="input" placeholder="e.g. Solar Site Engineer" /></div>
            <div><label className="label">Organisation</label><input className="input" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Category</label><select className="input">{jobCategories.map((c) => <option key={c.value}>{c.label}</option>)}</select></div>
              <div><label className="label">Type</label><select className="input">{jobTypes.map((t) => <option key={t}>{t}</option>)}</select></div>
            </div>
            <div><label className="label">Description</label><textarea rows={4} className="input" /></div>
            <button className="btn-primary justify-self-start">Submit for review</button>
          </fieldset>
        </section>
        <section className="card">
          <h2 className="text-xl font-bold text-slate-900">Send us your job now</h2>
          <p className="mt-1 text-sm text-slate-600">Paste the job details or a link, and we&apos;ll list it within 1 working day.</p>
          <div className="mt-5"><ContactForm defaultTopic="Post jobs on GreenJobsBD" /></div>
        </section>
      </div>
    </>
  );
}
