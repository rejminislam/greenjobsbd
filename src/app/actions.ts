"use server";

import { getSupabase } from "@/lib/supabase";

// Server actions: these run on the server when a form is submitted,
// check the input, and save it to Supabase.

export type FormState = { ok: boolean; message: string } | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, name: string, max = 500) {
  const value = String(formData.get(name) ?? "").trim();
  return value.slice(0, max);
}

/** Bots fill every field; people never see the hidden "website" field. */
function isSpam(formData: FormData) {
  return text(formData, "website") !== "";
}

const notReady: FormState = {
  ok: false,
  message: "Sign-ups aren't switched on yet. Please try again soon.",
};

export async function subscribeNewsletter(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (isSpam(formData)) return { ok: true, message: "Thanks for subscribing!" };

  const email = text(formData, "email", 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, message: "Please enter a valid email address." };

  const supabase = getSupabase();
  if (!supabase) return notReady;

  const { error } = await supabase.from("newsletter_subscribers").insert({ email });
  // 23505 = this email is already on the list; treat it as success.
  if (error && error.code !== "23505") {
    console.error("Newsletter sign-up failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return { ok: true, message: "Thanks for subscribing! We'll send you new green jobs." };
}

export async function joinTalentPool(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (isSpam(formData)) return { ok: true, message: "Thanks for joining!" };

  const row = {
    full_name: text(formData, "full_name", 120),
    email: text(formData, "email", 200).toLowerCase(),
    phone: text(formData, "phone", 30) || null,
    university: text(formData, "university", 150) || null,
    field_of_study: text(formData, "field_of_study", 150) || null,
    graduation_year: Number(text(formData, "graduation_year", 4)) || null,
    interests: formData.getAll("interests").map(String).slice(0, 10),
    linkedin_url: text(formData, "linkedin_url", 300) || null,
    about: text(formData, "about", 1000) || null,
    consent: formData.get("consent") === "on",
  };

  if (row.full_name.length < 2) return { ok: false, message: "Please enter your full name." };
  if (!EMAIL_RE.test(row.email)) return { ok: false, message: "Please enter a valid email address." };
  if (!row.consent)
    return { ok: false, message: "Please agree that we can store your details and contact you." };
  if (row.linkedin_url && !row.linkedin_url.startsWith("https://"))
    return { ok: false, message: "Your LinkedIn link should start with https://" };

  const supabase = getSupabase();
  if (!supabase) return notReady;

  const { error } = await supabase.from("signups").insert(row);
  if (error) {
    if (error.code === "23505")
      return { ok: true, message: "You're already in the talent pool. Thank you!" };
    console.error("Talent pool sign-up failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return {
    ok: true,
    message: "Welcome to the GreenJobsBD talent pool! We'll be in touch when matching roles come up.",
  };
}

export async function sendContactMessage(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (isSpam(formData)) return { ok: true, message: "Thanks, we'll be in touch." };

  const row = {
    name: text(formData, "name", 120),
    email: text(formData, "email", 200).toLowerCase(),
    organisation: text(formData, "organisation", 150) || null,
    topic: text(formData, "topic", 60) || "Other",
    message: text(formData, "message", 3000),
  };

  if (row.name.length < 2) return { ok: false, message: "Please enter your name." };
  if (!EMAIL_RE.test(row.email)) return { ok: false, message: "Please enter a valid email address." };
  if (row.message.length < 10) return { ok: false, message: "Please write a short message." };

  const supabase = getSupabase();
  if (!supabase) return notReady;

  const { error } = await supabase.from("contact_messages").insert(row);
  if (error) {
    console.error("Contact message failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return { ok: true, message: "Thanks! We've received your message and will reply within 2 working days." };
}

const CATEGORY_VALUES = [
  "renewable-energy", "green-construction", "rmg-sustainability",
  "esg-green-finance", "climate-smart-agriculture", "ngo-development",
];

/** Employer job posting. Saved as "pending" until the team approves it in Supabase. */
export async function submitJob(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isSpam(formData)) return { ok: true, message: "Thanks! We'll review your job shortly." };

  let applyUrl = text(formData, "apply_url", 300);
  if (EMAIL_RE.test(applyUrl)) applyUrl = `mailto:${applyUrl}`;

  const deadline = text(formData, "deadline", 10);
  const row = {
    organisation: text(formData, "organisation", 150),
    contact_name: text(formData, "contact_name", 120),
    contact_email: text(formData, "contact_email", 200).toLowerCase(),
    contact_phone: text(formData, "contact_phone", 30) || null,
    title: text(formData, "title", 150),
    category: text(formData, "category", 40),
    job_type: text(formData, "job_type", 30) || null,
    experience_level: text(formData, "experience_level", 20) || null,
    location: text(formData, "location", 100) || null,
    salary: text(formData, "salary", 100) || null,
    description: text(formData, "description", 5000),
    apply_url: applyUrl,
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
  };

  if (row.organisation.length < 2) return { ok: false, message: "Please enter your organisation's name." };
  if (row.contact_name.length < 2) return { ok: false, message: "Please enter your name." };
  if (!EMAIL_RE.test(row.contact_email)) return { ok: false, message: "Please enter a valid email address." };
  if (row.title.length < 3) return { ok: false, message: "Please enter the job title." };
  if (!CATEGORY_VALUES.includes(row.category)) return { ok: false, message: "Please choose a sector." };
  if (row.description.length < 30) return { ok: false, message: "Please add a short job description (at least a few sentences)." };
  if (!/^(https:\/\/|http:\/\/|mailto:)/.test(row.apply_url))
    return { ok: false, message: "Please give a link (starting with https://) or an email address for applications." };
  if (formData.get("consent") !== "on")
    return { ok: false, message: "Please confirm this is a real vacancy and you may post it." };

  const supabase = getSupabase();
  if (!supabase) return notReady;

  const { error } = await supabase.from("job_submissions").insert(row);
  if (error) {
    console.error("Job submission failed:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return {
    ok: true,
    message: "Thank you! Your job has been sent for review. We'll publish it within 1 working day and email you if we have questions.",
  };
}
