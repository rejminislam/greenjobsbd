"use client";

import { useActionState } from "react";
import { sendContactMessage } from "@/app/actions";
import { FormMessage, Honeypot } from "./FormMessage";

const topics = [
  "Hire green talent",
  "Post jobs on GreenJobsBD",
  "Capacity development / training",
  "Partnership or sponsorship",
  "Other",
];

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [state, action, pending] = useActionState(sendContactMessage, null);

  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <div>
        <label htmlFor="name" className="label">Your name</label>
        <input id="name" name="name" required className="input" />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required className="input" />
      </div>
      <div>
        <label htmlFor="organisation" className="label">Organisation (optional)</label>
        <input id="organisation" name="organisation" className="input" />
      </div>
      <div>
        <label htmlFor="topic" className="label">What is it about?</label>
        <select id="topic" name="topic" defaultValue={defaultTopic ?? topics[0]} className="input">
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" name="message" rows={5} required minLength={10} maxLength={3000} className="input" />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
