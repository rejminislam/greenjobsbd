import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { getCourses } from "@/lib/data";

export const metadata: Metadata = {
  title: "Green skills and training courses",
  description: "Courses and training in Bangladesh and online that build skills for green jobs.",
};

export default async function SkillsPage() {
  const courses = await getCourses();

  return (
    <>
      <PageHeader
        title="Skills & training"
        intro="Courses that build the skills green employers ask for, from solar installation to ESG reporting. Many are free and online."
      />
      <div className="container-page grid gap-4 py-8 md:grid-cols-2">
        {courses.map((c) => (
          <article key={c.id} className="card flex flex-col">
            <div className="flex flex-wrap gap-2">
              {c.topic && <span className="badge">{c.topic}</span>}
              {c.mode && <span className="badge bg-slate-100 text-slate-700">{c.mode}</span>}
              {c.cost && <span className="badge bg-accent-100 text-accent-700">{c.cost}</span>}
            </div>
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{c.title}</h2>
            <p className="text-sm text-slate-600">{c.provider}</p>
            {c.description && <p className="mt-2 flex-1 text-sm text-slate-700">{c.description}</p>}
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-4 self-start">
              View course
            </a>
          </article>
        ))}
        {courses.length === 0 && <p className="text-slate-600">Courses are being added. Check back soon.</p>}
      </div>
    </>
  );
}
