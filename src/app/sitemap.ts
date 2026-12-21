import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { getOpenJobs } from "@/lib/data";
import { site } from "@/lib/site";

// Builds /sitemap.xml for Google Search Console.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/jobs", "/skills", "/scholarships", "/talent-pool", "/blog", "/about", "/work-with-us", "/employers", "/tenders", "/conferences"];
  const jobs = await getOpenJobs();
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...jobs.map((j) => ({ url: `${site.url}/jobs/${j.id}`, lastModified: j.created_at })),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
