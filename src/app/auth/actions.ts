"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/actions";
import { supabaseConfigured } from "@/lib/supabase";
import { createSupabaseServer } from "@/lib/supabase-server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow redirects to pages on this site. */
function safeNext(value: FormDataEntryValue | null, fallback = "/account") {
  const next = String(value ?? "");
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_SITE_URL ?? "";
}

const notReady: FormState = { ok: false, message: "Accounts aren't switched on yet (Supabase isn't connected)." };

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) return notReady;
  const role = formData.get("role") === "recruiter" ? "recruiter" : "applicant";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim().slice(0, 120);
  const companyName = String(formData.get("company_name") ?? "").trim().slice(0, 150);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 30);

  if (fullName.length < 2) return { ok: false, message: "Please enter your name." };
  if (!/^[+0-9][0-9 -]{6,}$/.test(phone)) return { ok: false, message: "Please enter a valid phone number." };
  if (!EMAIL_RE.test(email)) return { ok: false, message: "Please enter a valid email address." };
  if (password.length < 8) return { ok: false, message: "Your password needs at least 8 characters." };
  if (role === "recruiter" && companyName.length < 2)
    return { ok: false, message: "Please enter your company or organisation name." };

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { role, full_name: fullName, phone, company_name: role === "recruiter" ? companyName : null },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/account`,
    },
  });
  if (error) return { ok: false, message: error.message };

  // If email confirmation is switched off in Supabase, the user is logged in straight away.
  if (data.session) redirect(role === "recruiter" ? "/employers" : "/account");
  return {
    ok: true,
    message: `Almost done! We've sent a confirmation link to ${email}. Open it to activate your account.`,
  };
}

export async function logIn(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) return notReady;
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      ok: false,
      message: error.message.includes("confirm")
        ? "Please confirm your email first. Check your inbox for the link."
        : "Wrong email or password.",
    };
  }
  redirect(safeNext(formData.get("next")));
}

export async function logOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/");
}

export async function sendPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) return notReady;
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, message: "Please enter a valid email address." };
  const supabase = await createSupabaseServer();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/account/password`,
  });
  // Same answer whether or not the account exists, so emails can't be guessed.
  return { ok: true, message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, message: "Your password needs at least 8 characters." };
  if (password !== String(formData.get("confirm") ?? "")) return { ok: false, message: "The two passwords don't match." };
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Your password has been changed." };
}
