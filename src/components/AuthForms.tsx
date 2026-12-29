"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { logIn, sendPasswordReset, signUp, updatePassword } from "@/app/auth/actions";
import { FormMessage } from "./FormMessage";

export function LoginForm({ next, linkError, admin = false }: { next: string; linkError: boolean; admin?: boolean }) {
  const [state, action, pending] = useActionState(logIn, linkError
    ? { ok: false, message: "That link has expired or was already used. Please log in or request a new one." }
    : null);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="password" className="label">Password</label>
          <Link href="/forgot-password" className="text-xs text-brand-700 hover:underline">Forgot password?</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <button type="submit" className="btn-primary py-2.5" disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
      <FormMessage state={state} />
      {!admin && (
        <p className="text-center text-sm text-slate-600">
          New here? <Link href="/signup" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
        </p>
      )}
      <p className="text-center">
        {admin ? (
          <Link href="/login" className="text-xs text-slate-500 hover:text-teal-700 hover:underline">← Back to the regular log in</Link>
        ) : (
          <Link href="/admin/login" className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-500 transition hover:border-teal-400 hover:text-teal-700">
            🔒 Admin login
          </Link>
        )}
      </p>
    </form>
  );
}

export function SignupForm({ initialRole }: { initialRole: "applicant" | "recruiter" }) {
  const [state, action, pending] = useActionState(signUp, null);
  const [role, setRole] = useState(initialRole);

  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action} className="grid gap-4">
      <fieldset>
        <legend className="label">I want to…</legend>
        <div className="grid grid-cols-2 gap-2">
          {([
            ["applicant", "Find a job", "Search and apply"],
            ["recruiter", "Hire talent", "Post jobs, see applicants"],
          ] as const).map(([value, title, text]) => (
            <label
              key={value}
              className={`cursor-pointer rounded-lg border p-3 text-sm transition ${
                role === value ? "border-brand-600 bg-brand-50 ring-2 ring-brand-200" : "border-slate-300 hover:border-teal-400"
              }`}
            >
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
              <span className="block font-semibold text-ink">{title}</span>
              <span className="text-xs text-slate-600">{text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="full_name" className="label">Your full name</label>
        <input id="full_name" name="full_name" autoComplete="name" required className="input" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Phone number</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" required placeholder="01XXXXXXXXX" className="input" />
      </div>
      {role === "recruiter" && (
        <div>
          <label htmlFor="company_name" className="label">Company or organisation</label>
          <input id="company_name" name="company_name" autoComplete="organization" required className="input" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="label">{role === "recruiter" ? "Work email" : "Email"}</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
      </div>
      {role === "recruiter" && (
        <p className="rounded-lg bg-accent-100 px-3 py-2 text-xs text-accent-700">
          Recruiter accounts are checked by our team before you can post jobs. This usually takes 1 working day.
        </p>
      )}
      <button type="submit" className="btn-primary py-2.5" disabled={pending}>
        {pending ? "Creating account…" : role === "recruiter" ? "Create recruiter account" : "Create account"}
      </button>
      <FormMessage state={state} />
      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(sendPasswordReset, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required className="input" />
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button>
      <FormMessage state={state} />
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, null);
  if (state?.ok) return (
    <div>
      <FormMessage state={state} />
      <Link href="/account" className="btn-primary mt-4">Go to my account</Link>
    </div>
  );
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="password" className="label">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
      </div>
      <div>
        <label htmlFor="confirm" className="label">Type it again</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save new password"}</button>
      <FormMessage state={state} />
    </form>
  );
}
