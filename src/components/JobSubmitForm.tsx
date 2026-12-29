"use client";

import { useActionState, useState } from "react";
import { postJob } from "@/app/account/actions";
import { experienceLevels, jobCategories, jobTypes, popularLocations } from "@/lib/site";
import { FormMessage } from "./FormMessage";

/** The "Post a green job" form for logged-in recruiters. */
export function JobSubmitForm({ company }: { company: string | null }) {
  const [state, action, pending] = useActionState(postJob, null);
  const [mode, setMode] = useState<"site" | "external">("site");

  return (
    <form action={action} className="grid gap-6">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-semibold text-ink">The job</legend>
        {company ? (
          <p className="text-sm text-slate-600 sm:col-span-2">Posting for <strong className="text-ink">{company}</strong></p>
        ) : (
          <Field label="Organisation" name="organisation" required className="sm:col-span-2" />
        )}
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
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-2 text-lg font-semibold text-ink">How should people apply?</legend>
        {([
          ["site", "Through GreenJobsBD (recommended)", "Applicants send their CV here and you see them all in your account."],
          ["external", "On our own website or by email", "We link to your careers page or email address instead."],
        ] as const).map(([value, title, text]) => (
          <label key={value} className={`flex cursor-pointer gap-3 rounded-lg border p-3 text-sm transition ${mode === value ? "border-brand-600 bg-brand-50" : "border-slate-300 hover:border-teal-400"}`}>
            <input type="radio" name="apply_mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="mt-1 accent-brand-600" />
            <span><span className="block font-semibold text-ink">{title}</span><span className="text-slate-600">{text}</span></span>
          </label>
        ))}
        {mode === "external" && (
          <Field label="Application link or email" name="apply_url" required placeholder="https://yourcompany.com/careers/... or jobs@yourcompany.com" />
        )}
      </fieldset>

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
  label, name, className = "", ...props
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} className="input" {...props} />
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
