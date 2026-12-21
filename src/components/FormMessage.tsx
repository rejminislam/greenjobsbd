import type { FormState } from "@/app/actions";

export function FormMessage({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p
      role="status"
      className={`mt-3 rounded-lg px-3 py-2 text-sm ${
        state.ok ? "bg-brand-50 text-brand-800" : "bg-red-50 text-red-700"
      }`}
    >
      {state.message}
    </p>
  );
}

/** Hidden field that only bots fill in. Don't remove it. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
