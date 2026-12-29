import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Summaries for the admin team.
//  - "summary":  what happened on the site in the last 12 hours
//  - "requests": everything waiting for an admin decision (sent every 6 hours)
// They're shown on the admin dashboard, and emailed by /api/digest once an
// email service is connected (see docs/SETUP_GUIDE.md, "Admin email digests").

export type DigestKind = "summary" | "requests";
export type Digest = { subject: string; items: { label: string; count: number; detail?: string[] }[] };

export async function buildDigest(supabase: SupabaseClient, kind: DigestKind): Promise<Digest> {
  if (kind === "requests") {
    const [{ data: recruiters }, { data: jobs }] = await Promise.all([
      supabase.from("profiles").select("full_name, company_name, email").eq("role", "recruiter").eq("recruiter_status", "pending"),
      supabase.from("jobs").select("title, employer").eq("status", "pending"),
    ]);
    return {
      subject: "GreenJobsBD: requests waiting for review",
      items: [
        {
          label: "Recruiter accounts to approve",
          count: recruiters?.length ?? 0,
          detail: (recruiters ?? []).map((r) => `${r.company_name ?? "?"} (${r.full_name ?? ""}, ${r.email})`),
        },
        { label: "Jobs to approve", count: jobs?.length ?? 0, detail: (jobs ?? []).map((j) => `${j.title} at ${j.employer}`) },
      ],
    };
  }

  const since = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
  const count = async (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true }).gte("created_at", since);
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const [applicants, recruiters, jobs, applications, messages, pool, subscribers] = await Promise.all([
    count("profiles", ["role", "applicant"]),
    count("profiles", ["role", "recruiter"]),
    count("jobs"),
    count("applications"),
    count("contact_messages"),
    count("signups"),
    count("newsletter_subscribers"),
  ]);
  return {
    subject: "GreenJobsBD: last 12 hours",
    items: [
      { label: "New job seekers", count: applicants },
      { label: "New recruiters", count: recruiters },
      { label: "Jobs added", count: jobs },
      { label: "Applications sent", count: applications },
      { label: "Contact messages", count: messages },
      { label: "Talent pool sign-ups", count: pool },
      { label: "Newsletter subscribers", count: subscribers },
    ],
  };
}

export function digestText(d: Digest) {
  return [
    d.subject,
    "",
    ...d.items.flatMap((i) => [`${i.label}: ${i.count}`, ...(i.detail ?? []).map((x) => `  - ${x}`)]),
  ].join("\n");
}
