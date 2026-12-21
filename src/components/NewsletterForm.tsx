"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions";
import { FormMessage, Honeypot } from "./FormMessage";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);

  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action}>
      <Honeypot />
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className={`input ${dark ? "border-brand-700 bg-brand-800 text-white placeholder:text-brand-300" : ""}`}
        />
        <button type="submit" className={dark ? "btn bg-white text-brand-800 hover:bg-brand-100" : "btn-primary"} disabled={pending}>
          {pending ? "Saving…" : "Subscribe"}
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
