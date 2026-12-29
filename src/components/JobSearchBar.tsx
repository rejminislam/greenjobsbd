import { popularLocations } from "@/lib/site";

/**
 * Keyword + location search, as on most big job sites.
 * A plain HTML form that sends people to /jobs?q=...&location=...
 */
export function JobSearchBar({ q = "", location = "", large = false }: { q?: string; location?: string; large?: boolean }) {
  const field = `input border-0 bg-transparent shadow-none focus:ring-0 ${large ? "py-3 text-base" : ""}`;
  return (
    <form action="/jobs" role="search" className="flex flex-col gap-2 rounded-xl bg-surface p-2 shadow-lg ring-1 ring-slate-200 sm:flex-row sm:items-center">
      <label className="flex flex-1 items-center gap-2 px-2">
        <SearchIcon />
        <span className="sr-only">Job title, keyword or company</span>
        <input name="q" defaultValue={q} placeholder="Job title, keyword or company" className={field} />
      </label>
      <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
      <label className="flex flex-1 items-center gap-2 border-t border-slate-100 px-2 sm:border-0">
        <PinIcon />
        <span className="sr-only">Location</span>
        <input name="location" list="locations" defaultValue={location} placeholder="Location, e.g. Dhaka" className={field} />
        <datalist id="locations">
          {popularLocations.map((l) => <option key={l} value={l} />)}
        </datalist>
      </label>
      <button type="submit" className={`btn-primary ${large ? "px-8 py-3 text-base" : "px-6 py-2.5"}`}>
        Search jobs
      </button>
    </form>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-slate-400" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-slate-400" aria-hidden="true">
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
