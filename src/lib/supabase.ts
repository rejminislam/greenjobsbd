import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Reads the Supabase address and public key from environment variables.
// Locally they come from `.env.local`; on Vercel from Project Settings > Environment Variables.
// The public ("publishable" / "anon") key is safe to use here because
// row-level security in Supabase decides what it may read or write.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/** Returns a Supabase client, or null when Supabase isn't set up yet. */
export function getSupabase(): SupabaseClient | null {
  if (!url || !key) return null;
  if (!client) {
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

export const supabaseConfigured = Boolean(url && key);
