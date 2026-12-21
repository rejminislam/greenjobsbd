import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { formatDate, getScholarships } from "@/lib/data";

export const metadata: Metadata = {
  title: "Green scholarships and education",
  description: "Scholarships and degree programmes in environment, climate and sustainability for students from Bangladesh.",
};

export default async function ScholarshipsPage() {
  const items = await getScholarships();

  return (
    <>
      <PageHeader
        title="Scholarships & education"
        intro="Funded study in environment, climate, energy and sustainability, in Bangladesh and abroad."
      />
      <div className="container-page grid gap-4 py-8 md:grid-cols-2">
        {items.map((s) => (
          <article key={s.id} className="card flex flex-col">
            <div className="flex flex-wrap gap-2">
              {s.level && <span className="badge">{s.level}</span>}
              {s.country && <span className="badge bg-slate-100 text-slate-700">{s.country}</span>}
              {s.funding && <span className="badge bg-accent-100 text-accent-700">{s.funding}</span>}
            </div>
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{s.title}</h2>
            <p className="text-sm text-slate-600">{s.provider}</p>
            {s.description && <p className="mt-2 flex-1 text-sm text-slate-700">{s.description}</p>}
            <div className="mt-4 flex items-center justify-between gap-3">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Details & apply
              </a>
              {s.deadline && <span className="text-xs text-slate-500">Deadline: {formatDate(s.deadline)}</span>}
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="text-slate-600">Scholarships are being added. Check back soon.</p>}
      </div>
    </>
  );
}
