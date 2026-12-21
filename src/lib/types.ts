// These shapes match the Supabase tables in supabase/schema.sql.

export type Job = {
  id: string;
  title: string;
  employer: string;
  category: string;
  job_type: string | null;
  experience_level: string | null; // Entry / Mid / Senior
  location: string | null;
  salary: string | null; // free text, e.g. "BDT 40,000–60,000 / month" or "Negotiable"
  description: string | null;
  apply_url: string;
  deadline: string | null; // "YYYY-MM-DD"
  source: string | null;
  created_at: string;
};

/** A job plus flags worked out when the list is loaded. */
export type JobWithFlags = Job & {
  is_new: boolean; // added in the last 3 days
  closing_soon: boolean; // deadline within 7 days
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

export type Tender = {
  id: string;
  title: string;
  buyer: string;
  tender_type: string | null; // Tender / RFP / EOI / RFQ
  category: string | null;
  location: string | null;
  description: string | null;
  url: string;
  deadline: string | null;
  created_at: string;
};

export type GreenEvent = {
  id: string;
  title: string;
  organiser: string;
  event_type: string | null; // Conference / Job fair / Webinar / Workshop
  location: string | null;
  is_online: boolean;
  start_date: string; // YYYY-MM-DD
  end_date: string | null;
  description: string | null;
  url: string | null;
  created_at: string;
};
