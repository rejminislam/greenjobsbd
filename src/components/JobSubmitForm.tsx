"use client";

import { useActionState } from "react";
import { submitJob } from "@/app/actions";
import { experienceLevels, jobCategories, jobTypes, popularLocations } from "@/lib/site";
import { FormMessage, Honeypot } from "./FormMessage";

export function JobSubmitForm() {
  const [state, action, pending] = useActionState(submitJob, null);

  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action} className="grid gap-6">
      <Honeypot />
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-semibold text-navy-800">About you</legend>
        <Field label="Organisation" name="organisation" required />
        <Field label="Your name" name="contact_name" required />
        <Field label="Your email" name="contact_email" type="email" required hint="We'll only use this to contact you about this job." />
        <Field label="Phone (optional)" name="contact_phone" type="tel" />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-semibold text-navy-800">The job</legend>
        <Field label="Job title" name="title" required className="sm:col-span-2" placeholder="e.g. Solar Site Engineer" />
        <Select label="Sector" name="category" required options={jobCategories.map((c) => [c.value, c.label])} />
        <Select label="Job type" name="job_type" options={jobTypes.map((t) => [t, t])} />
        <Select label="Experience level" name="experience_level" options={experienceLevels.map((l) => [l, l])} />
        <div>
          <label htmlFor="location" className="label">Location</label>
          <input id="location" name="location" list="job-locations" className="input" placeholder="e.g. Dhaka or Remote" />
          <datalist id="job-locations">{popularLocations.map((l) => <option key={l} value={l} />)}</datalist>
        </div>
        <Field label="Salary (optional)" name="salary" placeholder="e.g. BDT 40,000–60,000 / month" />
        <Field label="Application deadline (optional)" name="deadline" type="date" />
        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">Job description</label>
          <textarea id="description" name="description" rows={8} required minLength={30} maxLength={5000} className="input"
            placeholder="Main responsibilities, requirements, and anything that makes this a green role." />
        </div>
        <Field label="How to apply: link or email" name="apply_url" required className="sm:col-span-2"
          placeholder="https://yourcompany.com/careers/... or jobs@yourcompany.com" />
      </fieldset>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-brand-600" />
        I confirm this is a real vacancy and I&apos;m allowed to post it. GreenJobsBD may edit it for length and clarity.
      </label>

      <div>
        <button type="submit" className="btn-primary px-6 py-3" disabled={pending}>
          {pending ? "Sending…" : "Submit job for review"}
        </button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

function Field({
  label, name, hint, className = "", ...props
}: { label: string; name: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} className="input" {...props} />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function Select({ label, name, options, required }: { label: string; name: string; options: string[][]; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <select id={name} name={name} required={required} defaultValue="" className="input">
        <option value="" disabled={required}>{required ? "Choose…" : "Not specified"}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
