import { createClient } from "@supabase/supabase-js";
import { buildDigest, digestText, type DigestKind } from "@/lib/digest";

// Emails the admin digest. Call it on a schedule:
//   /api/digest?kind=summary   every 12 hours
//   /api/digest?kind=requests  every 6 hours
// It does nothing until these are set in Vercel (Settings > Environment Variables):
//   CRON_SECRET                any long random text; the scheduler sends it as "Authorization: Bearer <secret>"
//   SUPABASE_SECRET_KEY        Supabase > Project Settings > API Keys > secret key (never share it)
//   RESEND_API_KEY             from resend.com, once you have an email sender
//   DIGEST_FROM, DIGEST_TO     e.g. "GreenJobsBD <alerts@yourdomain>" and the admin email address(es)
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return Response.json({ error: "Supabase secret key not set" }, { status: 500 });

  const kind: DigestKind = new URL(request.url).searchParams.get("kind") === "requests" ? "requests" : "summary";
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const digest = await buildDigest(supabase, kind);

  // Don't send an empty "requests" email
  if (kind === "requests" && digest.items.every((i) => i.count === 0)) {
    return Response.json({ sent: false, reason: "nothing waiting" });
  }

  const { RESEND_API_KEY, DIGEST_FROM, DIGEST_TO } = process.env;
  if (!RESEND_API_KEY || !DIGEST_FROM || !DIGEST_TO) {
    return Response.json({ sent: false, reason: "email service not connected yet", digest });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: DIGEST_FROM,
      to: DIGEST_TO.split(",").map((s) => s.trim()),
      subject: digest.subject,
      text: digestText(digest),
    }),
  });
  return Response.json({ sent: res.ok, status: res.status });
}
