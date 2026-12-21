import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { TalentPoolForm } from "@/components/TalentPoolForm";

export const metadata: Metadata = {
  title: "Join the green talent pool",
  description: "Add your details to the GreenJobsBD talent pool and hear about green jobs that match your interests.",
};

export default function TalentPoolPage() {
  return (
    <>
      <PageHeader
        title="Green talent pool"
        intro="Tell us what you study and what interests you. We'll let you know about matching green jobs, training and events."
      />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TalentPoolForm />
        </div>
        <aside className="card h-fit bg-brand-50 text-sm text-slate-700">
          <h2 className="font-semibold text-brand-900">What happens next?</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>We save your details securely. Only the GreenJobsBD team can see them.</li>
            <li>We contact you when a matching role or opportunity comes up.</li>
            <li>From 2027 you&apos;ll be able to build a full profile and upload your CV.</li>
          </ul>
          <Link href="/talent-pool/demo-profile" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
            See a preview of profiles →
          </Link>
        </aside>
      </div>
    </>
  );
}
