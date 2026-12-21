import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Green conferences, job fairs and events",
  description: "Upcoming green job fairs, conferences, webinars and workshops in Bangladesh and online.",
};

function day(date: string) {
  const d = new Date(date + "T00:00:00");
  return {
    dd: d.toLocaleDateString("en-GB", { day: "numeric" }),
    mon: d.toLocaleDateString("en-GB", { month: "short" }),
    full: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }),
  };
}

export default async function ConferencesPage() {
  const events = await getEvents();

  return (
    <>
      <PageHeader title="Conferences & events" intro="Green job fairs, conferences, webinars and workshops, in Bangladesh and online." />
      <div className="container-page py-8">
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => {
            const start = day(e.start_date);
            return (
              <article key={e.id} className="card flex gap-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-navy-800 text-white">
                  <span className="text-xl font-bold leading-none">{start.dd}</span>
                  <span className="text-xs uppercase text-teal-300">{start.mon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2">
                    {e.event_type && <span className="badge bg-teal-50 text-teal-700">{e.event_type}</span>}
                    {e.is_online && <span className="badge bg-navy-50 text-navy-700">Online</span>}
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-navy-800">{e.title}</h2>
                  <p className="text-sm text-slate-600">
                    {start.full}
                    {e.end_date && e.end_date !== e.start_date ? ` to ${day(e.end_date).full}` : ""}
                  </p>
                  <p className="text-sm text-slate-600">{e.organiser}{e.location ? ` · ${e.location}` : ""}</p>
                  {e.description && <p className="mt-2 text-sm text-slate-700">{e.description}</p>}
                  {e.url && (
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
                      Details & registration ↗
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {events.length === 0 && <p className="text-slate-600">No upcoming events yet. Check back soon.</p>}
        <p className="mt-8 text-sm text-slate-600">
          Organising a green event? <Link href="/work-with-us" className="text-brand-700 underline">Tell us about it</Link>.
        </p>
      </div>
    </>
  );
}
