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
  apply_url: string | null; // null = apply on GreenJobsBD (recruiter jobs)
  deadline: string | null; // "YYYY-MM-DD"
  source: string | null;
  posted_by: string | null; // recruiter's account id, for jobs posted on the site
  status?: "pending" | "approved" | "rejected";
  review_note?: string | null;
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

export type Role = "applicant" | "recruiter" | "admin";

export type Profile = {
  id: string;
  role: Role;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  university: string | null;
  field_of_study: string | null;
  graduation_year: number | null;
  linkedin_url: string | null;
  about: string | null;
  cv_path: string | null;
  photo_path: string | null;
  recruiter_status: "pending" | "approved" | "rejected" | null;
  review_note: string | null;
  company_name: string | null;
  company_website: string | null;
  designation: string | null;
  created_at: string;
};

export type ApplicationStatus = "submitted" | "reviewed" | "shortlisted" | "rejected" | "hired";

export type Application = {
  id: string;
  job_id: string;
  applicant_id: string;
  cover_note: string | null;
  cv_path: string | null;
  photo_path: string | null;
  applicant_name: string | null;
  applicant_phone: string | null;
  applicant_email: string | null;
  status: ApplicationStatus;
  created_at: string;
};
