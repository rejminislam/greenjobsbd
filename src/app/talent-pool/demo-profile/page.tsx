import type { Metadata } from "next";
import Link from "next/link";
import { DemoBanner } from "@/components/DemoBanner";

export const metadata: Metadata = {
  title: "Talent profile (preview)",
  robots: { index: false },
};

// DEMO PAGE: a made-up example profile that shows how profiles will look.
export default function DemoProfilePage() {
  return (
    <>
      <DemoBanner what="Full talent profiles with CV upload" />
      <div className="container-page grid gap-8 py-10 lg:grid-cols-3">
        <div className="card lg:col-span-1">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-800">SA</div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Sample Applicant</h1>
          <p className="text-slate-600">BSc Environmental Science, final year</p>
          <p className="text-sm text-slate-500">Dhaka · Available from June 2027</p>
          <button className="btn-primary mt-5 w-full" disabled>Download CV</button>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <section className="card">
            <h2 className="font-semibold text-slate-900">Interests</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Renewable energy", "ESG & green finance", "Climate-smart agriculture"].map((t) => <span key={t} className="badge">{t}</span>)}
            </div>
          </section>
          <section className="card">
            <h2 className="font-semibold text-slate-900">Skills</h2>
            <p className="mt-2 text-sm text-slate-700">GIS mapping · Environmental impact assessment · Excel and Power BI · Report writing (English and Bangla)</p>
          </section>
          <section className="card">
            <h2 className="font-semibold text-slate-900">Green training completed</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
              <li>Introduction to climate change (online course)</li>
              <li>Solar PV basics (2-day workshop)</li>
            </ul>
          </section>
          <Link href="/talent-pool" className="btn-secondary">Join the talent pool now</Link>
        </div>
      </div>
    </>
  );
}
