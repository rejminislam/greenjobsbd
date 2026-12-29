import "server-only";
import { redirect } from "next/navigation";
import { supabaseConfigured } from "./supabase";
import { createSupabaseServer } from "./supabase-server";
import type { Profile, Role } from "./types";

export type CurrentUser = { id: string; email: string; profile: Profile };

/** The logged-in user with their profile, or null. Must be used inside <Suspense>. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!profile) return null;
  return { id: user.id, email: user.email ?? "", profile: profile as Profile };
}

/** Like getCurrentUser, but sends visitors to the login page (and wrong roles home). */
export async function requireUser(roles?: Role[], next = "/account"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(user.profile.role)) redirect("/account");
  return user;
}

export function displayName(user: CurrentUser) {
  return user.profile.full_name || user.profile.company_name || user.email.split("@")[0];
}
