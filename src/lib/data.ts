import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";
import { sampleCourses, sampleJobs, sampleScholarships } from "./sample-data";
import type { Course, Job, Scholarship } from "./types";

// All reads from the database live here.
// "use cache" keeps each result for a few minutes so the site stays fast;
// new rows you add in Supabase appear on the site within about 5 minutes.

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Open jobs (deadline today or later, or no deadline), soonest deadline first. */
export async function getOpenJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = getSupabase();
  if (!supabase) return sampleJobs;

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("is_published", true)
    .or(`deadline.is.null,deadline.gte.${today()}`)
    .order("deadline", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("Could not load jobs:", error.message);
    return [];
  }
  return data as Job[];
}

export async function getJob(id: string): Promise<Job | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const supabase = getSupabase();
  if (!supabase) return sampleJobs.find((j) => j.id === id) ?? null;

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
  return data as Job | null;
}

export async function getCourses(): Promise<Course[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses");

  const supabase = getSupabase();
  if (!supabase) return sampleCourses;

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load courses:", error.message);
    return [];
  }
  return data as Course[];
}

export async function getScholarships(): Promise<Scholarship[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("scholarships");

  const supabase = getSupabase();
  if (!supabase) return sampleScholarships;

  const { data, error } = await supabase
    .from("scholarships")
    .select("*")
    .eq("is_published", true)
    .or(`deadline.is.null,deadline.gte.${today()}`)
    .order("deadline", { ascending: true, nullsFirst: false });

  if (error) {
    console.error("Could not load scholarships:", error.message);
    return [];
  }
  return data as Scholarship[];
}

export function formatDate(date: string | null) {
  if (!date) return null;
  return new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
