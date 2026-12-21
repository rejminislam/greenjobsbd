import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Editable } from "@/components/Editable";
import { isPlaceholder, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About GreenJobsBD",
  description: "Why GreenJobsBD exists, who runs it, and how we decide what counts as a green job.",
};

// TODO (content): replace or extend this text with the final About copy.
export default function AboutPage() {
  return (
    <>
      <PageHeader title="About GreenJobsBD" intro={`${site.name} is a ${site.organisation} initiative that brings green jobs, skills and opportunities in Bangladesh into one place.`} />
      <div className="container-page grid gap-12 py-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <section>
            <h2 className="text-2xl font-bold text-slate-900">Why we exist</h2>
            <p className="mt-3 text-slate-700">Young people in Bangladesh want work that matters, and the green economy is growing. But three gaps stand in the way:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6 text-slate-700">
              <li><strong>A visibility gap.</strong> Green roles are scattered across many sites, and most don&apos;t say &ldquo;green&rdquo; in the title.</li>
              <li><strong>A skills gap.</strong> Many graduates aren&apos;t yet job-ready for technical and supervisory green roles.</li>
              <li><strong>A matching gap.</strong> Employers have no dedicated channel to find green-ready talent.</li>
            </ul>
            <p className="mt-3 text-slate-700">GreenJobsBD brings these together: jobs, training, scholarships, events and a talent pool, in one place.</p>
          </section>

          <section id="green-job-definition" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-slate-900">What counts as a green job?</h2>
            <p className="mt-3 text-slate-700">We list a role if it meets at least one of these tests:</p>
            <ol className="mt-3 list-decimal space-y-3 pl-6 text-slate-700">
              <li><strong>Green sector:</strong> renewable energy, energy efficiency, green construction, waste and recycling, water, climate-smart agriculture, electric vehicles or eco-tourism.</li>
              <li><strong>Green tasks:</strong> the main tasks reduce harm to the environment, whatever the job title. Examples are ESG reporting, carbon accounting, compliance roles in LEED-certified garment factories, and sustainable finance roles in banks.</li>
              <li><strong>Climate and development:</strong> a role on a climate, environment or resilience programme at an NGO, development partner or government agency.</li>
            </ol>
          </section>
        </div>

        <aside className="card h-fit bg-brand-50">
          <h2 className="font-semibold text-brand-900">Get involved</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/talent-pool" className="text-brand-700 hover:underline">Join the talent pool</Link></li>
            <li><Link href="/employers" className="text-brand-700 hover:underline">Post green jobs</Link></li>
            <li><Link href="/work-with-us" className="text-brand-700 hover:underline">Partner with us</Link></li>
            <li><a href={`mailto:${site.contactEmail}`} className="text-brand-700 hover:underline"><Editable flagged={isPlaceholder(site.contactEmail)}>{site.contactEmail}</Editable></a></li>
          </ul>
        </aside>
      </div>
    </>
  );
}
