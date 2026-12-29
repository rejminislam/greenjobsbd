"use client";

import { useActionState } from "react";
import { applyToJob } from "@/app/account/actions";
import { FormMessage } from "./FormMessage";

type Defaults = { name: string; phone: string; email: string; hasCv: boolean; hasPhoto: boolean };

export function ApplyForm({ jobId, defaults }: { jobId: string; defaults: Defaults }) {
  const [state, action, pending] = useActionState(applyToJob.bind(null, jobId), null);

  if (state?.ok) return <FormMessage state={state} />;

  const fileClass = "input file:mr-3 file:rounded file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-brand-700";
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="applicant_name" className="label">Full name</label>
        <input id="applicant_name" name="applicant_name" required defaultValue={defaults.name} className="input" />
      </div>
      <div>
        <label htmlFor="applicant_phone" className="label">Phone number</label>
        <input id="applicant_phone" name="applicant_phone" type="tel" required defaultValue={defaults.phone} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="applicant_email" className="label">Email for this application (optional)</label>
        <input id="applicant_email" name="applicant_email" type="email" defaultValue={defaults.email} className="input" />
      </div>
      <div>
        <label htmlFor="apply-cv" className="label">{defaults.hasCv ? "Use a different CV (optional)" : "Your CV (PDF, up to 3 MB)"}</label>
        <input id="apply-cv" name="cv" type="file" accept="application/pdf,.pdf" required={!defaults.hasCv} className={fileClass} />
        {defaults.hasCv && <p className="mt-1 text-xs text-slate-500">Otherwise we send the CV saved in your account.</p>}
      </div>
      <div>
        <label htmlFor="apply-photo" className="label">Profile picture (optional)</label>
        <input id="apply-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={fileClass} />
        {defaults.hasPhoto && <p className="mt-1 text-xs text-slate-500">Your saved photo is used unless you choose another.</p>}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="cover_note" className="label">Cover letter (optional)</label>
        <textarea id="cover_note" name="cover_note" rows={6} maxLength={3000} className="input"
          placeholder="Why this role, and what you'd bring to it." />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary px-6 py-3" disabled={pending}>{pending ? "Sending…" : "Send application"}</button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
