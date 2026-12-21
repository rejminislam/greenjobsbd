// Blog posts. To add a post, copy one block below, change the text, and push to GitHub.
// Paragraphs are separated by a blank line. Lines starting with "## " become headings.

export type Post = {
  slug: string; // the web address: /blog/<slug>. Use lowercase-and-dashes.
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  body: string;
};

export const posts: Post[] = [
  {
    slug: "what-is-a-green-job-in-bangladesh",
    title: "What is a green job in Bangladesh?",
    date: "2027-01-05",
    summary: "Most green jobs don't have \"green\" in the title. Here's how we decide what to list, and where to look.",
    // TODO (content): starter draft. Replace with the final article.
    body: `When people hear "green job", they often think of solar panels. Those jobs matter, but they are only part of the picture.

## Three simple tests

At GreenJobsBD we list a job if it meets at least one of three tests.

First, the employer works in a green sector: renewable energy, energy efficiency, green construction, waste and recycling, water, climate-smart agriculture, electric vehicles or eco-tourism.

Second, the job's main tasks reduce harm to the environment, whatever the job title. An ESG analyst at a bank, a compliance officer in a LEED-certified garment factory or a carbon accountant all qualify.

Third, the role is part of a climate, environment or resilience programme at an NGO, development partner or government agency.

## How to search

Because many green roles don't say "green", search by task keywords instead: solar, ESG, sustainability, LEED, climate, environment, renewable.

## Where to start

Browse our jobs page, join the talent pool, and sign up for the weekly email so new roles come to you.`,
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
