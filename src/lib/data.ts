import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";
import { sampleCourses, sampleEvents, sampleJobs, sampleScholarships, sampleTenders } from "./sample-data";
import type { Course, GreenEvent, Job, JobWithFlags, Scholarship, Tender } from "./types";

// All reads from the database live here.
// "use cache" keeps each result for a few minutes so the site stays fast;
// new rows you add in Supabase appear on the site within about 5 minutes.
// While Supabase isn't connected, the sample data in sample-data.ts is used.

const DAY = 24 * 60 * 60 * 1000;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addFlags(job: Job): JobWithFlags {
  const now = Date.now();
  const deadline = job.deadline ? new Date(job.deadline + "T23:59:59").getTime() : null;
  return {
    ...job,
    is_new: now - new Date(job.created_at).getTime() < 3 * DAY,
    closing_soon: deadline !== null && deadline - now < 7 * DAY,
  };
}

/** Open jobs (deadline today or later, or no deadline), newest first. */
export async function getOpenJobs(): Promise<JobWithFlags[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = getSupabase();
  if (!supabase) {
    return sampleJobs.filter((j) => !j.deadline || j.deadline >= today()).map(addFlags);
  }

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("is_published", true)
    .or(`deadline.is.null,deadline.gte.${today()}`)
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) {
    console.error("Could not load jobs:", error.message);
    return [];
  }
  return (data as Job[]).map(addFlags);
}

export async function getJob(id: string): Promise<JobWithFlags | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = getSupabase();
  if (!supabase) {
    const job = sampleJobs.find((j) => j.id === id);
    return job ? addFlags(job) : null;
  }

  // Job ids are UUIDs; skip the query for anything else.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Could not load job:", error.message);
    return null;
  }
  return data ? addFlags(data as Job) : null;
}

/** Up to `limit` other open jobs in the same category. */
export async function getSimilarJobs(job: Job, limit = 4): Promise<JobWithFlags[]> {
  const jobs = await getOpenJobs();
  return jobs.filter((j) => j.id !== job.id && j.category === job.category).slice(0, limit);
}

/** Simple public list helper for the other listing tables. */
async function list<T>(
  table: string,
  sample: T[],
  opts: { deadlineColumn?: string; orderBy: string; ascending: boolean },
): Promise<T[]> {
  const supabase = getSupabase();
  if (!supabase) return sample;

  let query = supabase.from(table).select("*").eq("is_published", true);
  if (opts.deadlineColumn) {
    query = query.or(`${opts.deadlineColumn}.is.null,${opts.deadlineColumn}.gte.${today()}`);
  }
  const { data, error } = await query
    .order(opts.orderBy, { ascending: opts.ascending, nullsFirst: false })
    .limit(500);

  if (error) {
    console.error(`Could not load ${table}:`, error.message);
    return [];
  }
  return data as T[];
}

export async function getCourses(): Promise<Course[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses");
  return list<Course>("courses", sampleCourses, { orderBy: "created_at", ascending: false });
}

export async function getScholarships(): Promise<Scholarship[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("scholarships");
  return list<Scholarship>("scholarships", sampleScholarships, {
    deadlineColumn: "deadline",
    orderBy: "deadline",
    ascending: true,
  });
}

export async function getTenders(): Promise<Tender[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("tenders");
  return list<Tender>("tenders", sampleTenders, {
    deadlineColumn: "deadline",
    orderBy: "deadline",
    ascending: true,
  });
}

/** Upcoming events (not yet finished), soonest first. */
export async function getEvents(): Promise<GreenEvent[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("events");
  const supabase = getSupabase();
  if (!supabase) return sampleEvents;

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("is_published", true)
    .or(`end_date.gte.${today()},and(end_date.is.null,start_date.gte.${today()})`)
    .order("start_date", { ascending: true })
    .limit(200);

  if (error) {
    console.error("Could not load events:", error.message);
    return [];
  }
  return data as GreenEvent[];
}

export function formatDate(date: string | null) {
  if (!date) return null;
  const d = date.length === 10 ? new Date(date + "T00:00:00") : new Date(date);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
