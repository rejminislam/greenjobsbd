import type { Metadata } from "next";
import Link from "next/link";
import { DemoBanner } from "@/components/DemoBanner";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Green conferences and events",
  description: "Green job fairs, conferences, webinars and workshops in Bangladesh.",
};

// DEMO PAGE: example events only.
const examples = [
  { title: "Green Job Festival (example)", where: "University campus, Dhaka", when: "Spring 2027", text: "Meet green employers, attend skills workshops and get your CV reviewed." },
  { title: "Careers in ESG and green finance: webinar (example)", where: "Online", when: "February 2027", text: "Hear from sustainable finance professionals about how to get started." },
];

export default function ConferencesPage() {
  return (
    <>
      <DemoBanner what="The events calendar" />
      <PageHeader title="Conferences & events" intro="Green job fairs, conferences, webinars and workshops." />
      <div className="container-page grid gap-4 py-8 md:grid-cols-2">
        {examples.map((e) => (
          <article key={e.title} className="card">
            <p className="text-sm font-semibold text-accent-700">{e.when} · {e.where}</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">{e.title}</h2>
            <p className="mt-2 text-sm text-slate-700">{e.text}</p>
          </article>
        ))}
        <p className="text-sm text-slate-600 md:col-span-2">
          Organising a green event? <Link href="/work-with-us" className="text-brand-700 underline">Tell us about it</Link>.
        </p>
      </div>
    </>
  );
}
