import type { Metadata } from "next";
import Link from "next/link";
import { CompanyAvatar } from "@/components/CompanyAvatar";
import { PageHeader } from "@/components/PageHeader";
import { formatDate, getTenders } from "@/lib/data";
import { categoryLabel } from "@/lib/site";

export const metadata: Metadata = {
  title: "Green tenders and procurement in Bangladesh",
  description: "Green tenders, RFPs, RFQs and expressions of interest from government, development partners and companies in Bangladesh.",
};

export default async function TendersPage() {
  const tenders = await getTenders();

  return (
    <>
      <PageHeader
        title="Tenders & procurement"
        intro="Green tenders, requests for proposals and procurement notices from government, development partners and companies."
      />
      <div className="container-page py-8">
        <div className="grid gap-4">
          {tenders.map((t) => (
            <article key={t.id} className="card flex flex-col gap-4 sm:flex-row sm:items-center">
              <CompanyAvatar name={t.buyer} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-600">{t.buyer}{t.location ? ` · ${t.location}` : ""}</p>
                <h2 className="text-lg font-semibold text-navy-800">{t.title}</h2>
                {t.description && <p className="mt-1 text-sm text-slate-700">{t.description}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {t.tender_type && <span className="badge bg-navy-50 text-navy-700">{t.tender_type}</span>}
                  {t.category && <span className="badge">{categoryLabel(t.category)}</span>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                {t.deadline && <p className="text-sm text-slate-600">Closes {formatDate(t.deadline)}</p>}
                <a href={t.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">View notice ↗</a>
              </div>
            </article>
          ))}
          {tenders.length === 0 && <p className="text-slate-600">No open tenders right now. Check back soon.</p>}
        </div>
        <p className="mt-8 text-sm text-slate-600">
          Publishing a green tender? <Link href="/work-with-us" className="text-brand-700 underline">Send it to us</Link> and we&apos;ll list it.
        </p>
      </div>
    </>
  );
}
