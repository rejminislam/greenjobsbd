import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPost, posts } from "@/content/posts";
import { formatDate } from "@/lib/data";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await props.params).slug);
  if (!post) return { title: "Article not found" };
  return { title: post.title, description: post.summary, openGraph: { type: "article", title: post.title, description: post.summary } };
}

export default function PostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <div className="container-page max-w-3xl py-10">
      <Link href="/blog" className="text-sm font-semibold text-brand-700 hover:underline">← All articles</Link>
      <Suspense fallback={<p className="mt-6 text-slate-500">Loading…</p>}>
        <PostBody params={props.params} />
      </Suspense>
    </div>
  );
}

async function PostBody({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="mt-6">
      <p className="text-sm text-slate-500">{formatDate(post.date)}</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">{post.title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
        {post.body.split(/\n\s*\n/).map((block, i) =>
          block.startsWith("## ") ? (
            <h2 key={i} className="pt-4 text-xl font-bold text-slate-900">{block.slice(3)}</h2>
          ) : (
            <p key={i}>{block}</p>
          ),
        )}
      </div>
    </article>
  );
}
