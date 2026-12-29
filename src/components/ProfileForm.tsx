"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/account/actions";
import type { Profile } from "@/lib/types";
import { FormMessage } from "./FormMessage";

export function ProfileForm({ profile, cvUrl, photoUrl }: { profile: Profile; cvUrl: string | null; photoUrl: string | null }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const recruiter = profile.role === "recruiter";

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" name="full_name" defaultValue={profile.full_name} />
      <Field label="Phone" name="phone" type="tel" defaultValue={profile.phone} />
      {recruiter ? (
        <>
          <Field label="Company or organisation" name="company_name" defaultValue={profile.company_name} />
          <Field label="Your designation" name="designation" defaultValue={profile.designation} />
          <Field label="Company website" name="company_website" type="url" defaultValue={profile.company_website} className="sm:col-span-2" />
        </>
      ) : (
        <>
          <Field label="University or institution" name="university" defaultValue={profile.university} />
          <Field label="Field of study" name="field_of_study" defaultValue={profile.field_of_study} />
          <Field label="Graduation year" name="graduation_year" type="number" min={1980} max={2035} defaultValue={profile.graduation_year?.toString()} />
          <Field label="LinkedIn profile link" name="linkedin_url" type="url" defaultValue={profile.linkedin_url} />
          <div className="sm:col-span-2">
            <label htmlFor="about" className="label">About you</label>
            <textarea id="about" name="about" rows={4} maxLength={2000} defaultValue={profile.about ?? ""} className="input"
              placeholder="Your interests in green work, skills, and the kind of role you're looking for." />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cv" className="label">CV (PDF, up to 3 MB)</label>
            {cvUrl && (
              <p className="mb-2 text-sm text-slate-600">
                Current CV: <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">view</a>.
                Choose a new file to replace it.
              </p>
            )}
            <input id="cv" name="cv" type="file" accept="application/pdf,.pdf" className="input file:mr-3 file:rounded file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-brand-700" />
          </div>
        </>
      )}
      <div className="flex items-center gap-4 sm:col-span-2">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy-50 text-xs text-slate-500">No photo</div>
        )}
        <div className="flex-1">
          <label htmlFor="photo" className="label">{recruiter ? "Your photo or company logo" : "Profile picture"} (optional, JPG/PNG, up to 2 MB)</label>
          <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="input file:mr-3 file:rounded file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-brand-700" />
        </div>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

function Field({
  label, name, defaultValue, className = "", ...props
}: { label: string; name: string; defaultValue?: string | null; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue">) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} defaultValue={defaultValue ?? ""} className="input" {...props} />
    </div>
  );
}
