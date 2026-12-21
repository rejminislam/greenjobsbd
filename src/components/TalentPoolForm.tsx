"use client";

import { useActionState } from "react";
import { joinTalentPool } from "@/app/actions";
import { jobCategories } from "@/lib/site";
import { FormMessage, Honeypot } from "./FormMessage";

export function TalentPoolForm() {
  const [state, action, pending] = useActionState(joinTalentPool, null);

  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <Field label="Full name" name="full_name" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="Phone (optional)" name="phone" type="tel" />
      <Field label="University or institution" name="university" />
      <Field label="Field of study" name="field_of_study" />
      <Field label="Graduation year" name="graduation_year" type="number" min={1980} max={2035} />
      <Field label="LinkedIn profile link (optional)" name="linkedin_url" type="url" className="sm:col-span-2" />

      <fieldset className="sm:col-span-2">
        <legend className="label">Areas you&apos;re interested in</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {jobCategories.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="interests" value={c.value} className="h-4 w-4 accent-brand-600" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="sm:col-span-2">
        <label htmlFor="about" className="label">
          Tell us a little about yourself (optional)
        </label>
        <textarea id="about" name="about" rows={4} maxLength={1000} className="input" />
      </div>

      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-brand-600" />
        I agree that GreenJobsBD may store my details and contact me about green jobs and opportunities.
      </label>

      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Join the talent pool"}
        </button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  className = "",
  ...props
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} className="input" {...props} />
    </div>
  );
}
