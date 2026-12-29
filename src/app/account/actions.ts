"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { jobCategories } from "@/lib/site";
import { createSupabaseServer } from "@/lib/supabase-server";
import type { ApplicationStatus } from "@/lib/types";

// Actions for logged-in users. Each one checks who is calling, and the
// database's security rules check again, so nobody can act for someone else.

const UPLOADS = {
  cv: { bucket: "cvs", types: ["application/pdf"], max: 3 * 1024 * 1024, label: "Your CV must be a PDF", size: "3 MB", column: "cv_path" },
  photo: { bucket: "photos", types: ["image/jpeg", "image/png", "image/webp"], max: 2 * 1024 * 1024, label: "Your photo must be a JPG, PNG or WebP image", size: "2 MB", column: "photo_path" },
} as const;

function text(formData: FormData, name: string, max = 500) {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}
function optional(formData: FormData, name: string, max = 500) {
  return text(formData, name, max) || null;
}

/**
 * Uploads a CV or photo from the form field of the same name (if a file was chosen),
 * and saves it on the profile. Returns the stored path, null if none, or an error.
 */
async function uploadFile(kind: keyof typeof UPLOADS, userId: string, formData: FormData): Promise<{ path: string | null; error?: string }> {
  const cfg = UPLOADS[kind];
  const file = formData.get(kind);
  if (!(file instanceof File) || file.size === 0) return { path: null };
  if (!(cfg.types as readonly string[]).includes(file.type)) return { path: null, error: `${cfg.label}.` };
  if (file.size > cfg.max) return { path: null, error: `${cfg.label} smaller than ${cfg.size}.` };

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const path = `${userId}/${Date.now()}-${safeName}`;
  const supabase = await createSupabaseServer();
  const { error } = await supabase.storage.from(cfg.bucket).upload(path, file, { contentType: file.type });
  if (error) {
    console.error(`${kind} upload failed:`, error.message);
    return { path: null, error: `We couldn't upload your ${kind === "cv" ? "CV" : "photo"}. Please try again.` };
  }
  await supabase.from("profiles").update({ [cfg.column]: path }).eq("id", userId);
  return { path };
}

// ---------- Everyone ----------

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const isRecruiter = user.profile.role === "recruiter";

  const website = optional(formData, "company_website", 300);
  const linkedin = optional(formData, "linkedin_url", 300);
  if (website && !/^https?:\/\//.test(website)) return { ok: false, message: "The website should start with https://" };
  if (linkedin && !linkedin.startsWith("https://")) return { ok: false, message: "Your LinkedIn link should start with https://" };

  const changes: Record<string, unknown> = {
    full_name: optional(formData, "full_name", 120),
    phone: optional(formData, "phone", 30),
  };
  if (isRecruiter) {
    Object.assign(changes, {
      company_name: optional(formData, "company_name", 150),
      company_website: website,
      designation: optional(formData, "designation", 100),
    });
  } else {
    Object.assign(changes, {
      university: optional(formData, "university", 150),
      field_of_study: optional(formData, "field_of_study", 150),
      graduation_year: Number(text(formData, "graduation_year", 4)) || null,
      linkedin_url: linkedin,
      about: optional(formData, "about", 2000),
    });
  }

  const supabase = await createSupabaseServer();
  const { error } = await supabase.from("profiles").update(changes).eq("id", user.id);
  if (error) {
    console.error("Profile update failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  const photo = await uploadFile("photo", user.id, formData);
  if (photo.error) return { ok: false, message: `Profile saved, but: ${photo.error}` };
  if (!isRecruiter) {
    const cv = await uploadFile("cv", user.id, formData);
    if (cv.error) return { ok: false, message: `Profile saved, but: ${cv.error}` };
  }
  refresh();
  return { ok: true, message: "Saved." };
}

// ---------- Applicants ----------

export async function applyToJob(jobId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["applicant"], `/jobs/${jobId}`);

  const name = text(formData, "applicant_name", 120);
  const phone = text(formData, "applicant_phone", 30);
  const email = optional(formData, "applicant_email", 200);
  if (name.length < 2) return { ok: false, message: "Please enter your name." };
  if (!/^[+0-9][0-9 -]{6,}$/.test(phone)) return { ok: false, message: "Please enter a valid phone number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please check the email address." };

  const cv = await uploadFile("cv", user.id, formData);
  if (cv.error) return { ok: false, message: cv.error };
  const cvPath = cv.path ?? user.profile.cv_path;
  if (!cvPath) return { ok: false, message: "Please attach your CV as a PDF." };

  const photo = await uploadFile("photo", user.id, formData);
  if (photo.error) return { ok: false, message: photo.error };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.from("applications").insert({
    job_id: jobId,
    applicant_id: user.id,
    applicant_name: name,
    applicant_phone: phone,
    applicant_email: email,
    cover_note: optional(formData, "cover_note", 3000),
    cv_path: cvPath,
    photo_path: photo.path ?? user.profile.photo_path,
  });
  if (error) {
    if (error.code === "23505") return { ok: true, message: "You've already applied for this job." };
    console.error("Application failed:", error.message);
    return { ok: false, message: "We couldn't send your application. The job may have closed." };
  }
  // Keep the name and phone on the profile up to date for next time
  if (!user.profile.full_name || !user.profile.phone) {
    await supabase.from("profiles").update({ full_name: user.profile.full_name ?? name, phone: user.profile.phone ?? phone }).eq("id", user.id);
  }
  refresh();
  return { ok: true, message: "Application sent! You can follow its status in your account." };
}

// ---------- Recruiters ----------

export async function postJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["recruiter", "admin"], "/employers");
  if (user.profile.role === "recruiter" && user.profile.recruiter_status !== "approved") {
    return { ok: false, message: "Your recruiter account is still waiting for approval from our team." };
  }

  const applyMode = formData.get("apply_mode") === "external" ? "external" : "site";
  let applyUrl = optional(formData, "apply_url", 300);
  if (applyUrl && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applyUrl)) applyUrl = `mailto:${applyUrl}`;
  const deadline = text(formData, "deadline", 10);

  const row = {
    title: text(formData, "title", 150),
    employer: user.profile.company_name || text(formData, "organisation", 150),
    category: text(formData, "category", 40),
    job_type: optional(formData, "job_type", 30),
    experience_level: optional(formData, "experience_level", 20),
    location: optional(formData, "location", 100),
    salary: optional(formData, "salary", 100),
    description: text(formData, "description", 5000),
    apply_url: applyMode === "external" ? applyUrl : null,
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
    source: "Posted by employer",
    posted_by: user.id,
    status: "pending",
  };

  if (row.title.length < 3) return { ok: false, message: "Please enter the job title." };
  if (!row.employer) return { ok: false, message: "Please add your company name in your account first." };
  if (!jobCategories.some((c) => c.value === row.category)) return { ok: false, message: "Please choose a sector." };
  if (row.description.length < 30) return { ok: false, message: "Please add a short job description (a few sentences at least)." };
  if (applyMode === "external" && !/^(https?:\/\/|mailto:)/.test(row.apply_url ?? ""))
    return { ok: false, message: "Please give a link (starting with https://) or an email address for applications." };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.from("jobs").insert(row);
  if (error) {
    console.error("Job post failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  redirect("/account?posted=1");
}

export async function setApplicationStatus(applicationId: string, formData: FormData) {
  await requireUser(["recruiter", "admin"]);
  const status = String(formData.get("status")) as ApplicationStatus;
  if (!["submitted", "reviewed", "shortlisted", "rejected", "hired"].includes(status)) return;
  const supabase = await createSupabaseServer();
  await supabase.from("applications").update({ status }).eq("id", applicationId);
  refresh();
}

// ---------- Admins ----------

export async function reviewJob(jobId: string, formData: FormData) {
  await requireUser(["admin"]);
  const decision = formData.get("decision") === "approve" ? "approved" : "rejected";
  const supabase = await createSupabaseServer();
  await supabase
    .from("jobs")
    .update({ status: decision, review_note: optional(formData, "review_note", 500), reviewed_at: new Date().toISOString() })
    .eq("id", jobId);
  updateTag("jobs"); // show the change on the public site straight away
}

export async function setRole(profileId: string, formData: FormData) {
  const admin = await requireUser(["admin"]);
  const role = String(formData.get("role"));
  if (profileId === admin.id || !["applicant", "recruiter"].includes(role)) return;
  const supabase = await createSupabaseServer();
  await supabase
    .from("profiles")
    .update({ role, recruiter_status: role === "recruiter" ? "approved" : null })
    .eq("id", profileId);
  refresh();
}

export async function reviewRecruiter(profileId: string, formData: FormData) {
  await requireUser(["admin"]);
  const decision = formData.get("decision") === "approve" ? "approved" : "rejected";
  const supabase = await createSupabaseServer();
  await supabase
    .from("profiles")
    .update({ recruiter_status: decision, review_note: optional(formData, "review_note", 500) })
    .eq("id", profileId)
    .eq("role", "recruiter");
  refresh();
}
