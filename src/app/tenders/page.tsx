import type { Metadata } from "next";
import { DemoBanner } from "@/components/DemoBanner";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Green tenders and procurement",
  description: "Green tenders and procurement notices in Bangladesh, in one place.",
};

// DEMO PAGE: example rows only. Becomes a real database-driven list in February 2027.
const examples = [
  { title: "Supply and installation of rooftop solar systems (example)", buyer: "Example public agency", type: "Tender", closes: "15 Feb 2027" },
  { title: "Energy audit services for garment factories (example)", buyer: "Example industry association", type: "Request for proposals", closes: "28 Feb 2027" },
  { title: "Waste management consultancy (example)", buyer: "Example city corporation", type: "Expression of interest", closes: "10 Mar 2027" },
];

export default function TendersPage() {
  return (
    <>
      <DemoBanner what="The green tenders and procurement listing" />
      <PageHeader title="Tenders & procurement" intro="Green tenders, requests for proposals and procurement notices from government, development partners and companies." />
      <div className="container-page py-8">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr><th className="p-3">Title</th><th className="p-3">Buyer</th><th className="p-3">Type</th><th className="p-3">Closes</th></tr>
            </thead>
            <tbody>
              {examples.map((t) => (
                <tr key={t.title} className="border-t border-slate-200">
                  <td className="p-3 font-medium text-slate-900">{t.title}</td>
                  <td className="p-3">{t.buyer}</td>
                  <td className="p-3">{t.type}</td>
                  <td className="p-3">{t.closes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
