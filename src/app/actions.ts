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
