// These shapes match the Supabase tables in supabase/schema.sql.

export type Job = {
  id: string;
  title: string;
  employer: string;
  category: string;
  job_type: string | null;
  location: string | null;
  description: string | null;
  apply_url: string;
  deadline: string | null; // "YYYY-MM-DD"
  source: string | null;
  created_at: string;
};

export type Course = {
  id: string;
  title: string;
  provider: string;
  topic: string | null;
  mode: string | null; // Online / In person / Hybrid
  cost: string | null; // "Free", "BDT 5,000", ...
  description: string | null;
  url: string;
  created_at: string;
};

export type Scholarship = {
  id: string;
  title: string;
  provider: string;
  level: string | null; // Bachelor's / Master's / PhD / Short course
  country: string | null;
  funding: string | null;
  description: string | null;
  url: string;
  deadline: string | null;
  created_at: string;
};
