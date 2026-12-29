import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Supabase client that acts as the logged-in visitor (reads their login cookie).
 * Use it for anything to do with accounts. The database's security rules
 * then decide what this person may see or change.
 */
export async function createSupabaseServer() {
  // Login data is per visitor and per moment, so never prerender it.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a page (not an action): the proxy refreshes cookies instead.
          }
        },
      },
    },
  );
}
