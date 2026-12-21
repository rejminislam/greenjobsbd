import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Work with us: green hiring and capacity development",
  description: "Hiring support, training and partnerships for organisations building green teams in Bangladesh.",
};

const offers = [
  { title: "Green hiring", text: "Tell us the role and we'll help you reach students and graduates who want to work in the green economy." },
  { title: "Capacity development", text: "Workshops and training to help your team build green skills, from ESG basics to energy efficiency." },
  { title: "Partnerships", text: "Recruiters, NGOs, universities and companies: partner with us on job fairs, research and outreach." },
];

export default function WorkWithUsPage() {
  return (
    <>
      <PageHeader title="Work with us" intro="We help organisations in Bangladesh find green talent and build green skills." />
      <div className="container-page py-10">
        <div className="grid gap-4 md:grid-cols-3">
          {offers.map((o) => (
            <div key={o.title} className="card">
              <h2 className="font-semibold text-brand-800">{o.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{o.text}</p>
            </div>
          ))}
        </div>
        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-900">Get in touch</h2>
          <p className="mt-2 text-slate-700">Send us a message and we&apos;ll reply within 2 working days.</p>
          <div className="mt-6"><ContactForm /></div>
        </section>
      </div>
    </>
  );
}
