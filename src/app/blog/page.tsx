import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { posts } from "@/content/posts";
import { formatDate } from "@/lib/data";

export const metadata: Metadata = {
  title: "Insights on green jobs and skills",
  description: "Guides and short research on green jobs, skills and the green economy in Bangladesh.",
};

export default function BlogPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader title="Insights" intro="Guides and short research on green jobs and skills in Bangladesh." />
      <div className="container-page grid gap-4 py-8 md:grid-cols-2">
        {sorted.map((p) => (
          <article key={p.slug} className="card">
            <p className="text-xs text-slate-500">{formatDate(p.date)}</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              <Link href={`/blog/${p.slug}`} className="hover:text-brand-700">{p.title}</Link>
            </h2>
            <p className="mt-2 text-sm text-slate-700">{p.summary}</p>
          </article>
        ))}
      </div>
    </>
  );
}
