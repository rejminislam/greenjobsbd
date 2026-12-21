// Site-wide settings. Edit these to change names, menus and categories.

// =====================================================================
// ⚠️  PLACEHOLDERS: EDIT THESE
// Anything containing "PLACEHOLDER" is shown on the site with a yellow
// highlight so you can spot it. Replace each one with the real value
// and the highlight disappears by itself.
// Leave a social link as "" to hide it completely.
// =====================================================================
export const site = {
  name: "GreenJobsBD",
  tagline: "Green jobs, skills and opportunities in Bangladesh",
  description:
    "GreenJobsBD brings green jobs, internships, training, scholarships and opportunities in Bangladesh into one place, and connects employers with green-ready talent.",
  // Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://greenjobsbd.vercel.app, later your .com).
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  organisation: "Devtale",
  contactEmail: "PLACEHOLDER-contact@example.com", // ⚠️ EDIT ME: your business email
  social: {
    facebook: "https://www.facebook.com/PLACEHOLDER", // ⚠️ EDIT ME: Facebook page link
    linkedin: "https://www.linkedin.com/company/PLACEHOLDER", // ⚠️ EDIT ME: LinkedIn page link
    instagram: "https://www.instagram.com/PLACEHOLDER", // ⚠️ EDIT ME: Instagram link
  },
};

/** True while a value still needs editing (used to highlight it on the site). */
export function isPlaceholder(value: string) {
  return value.includes("PLACEHOLDER");
}

export const mainNav = [
  { href: "/jobs", label: "Jobs" },
  { href: "/skills", label: "Skills & Training" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/talent-pool", label: "Talent Pool" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];

export const moreNav = [
  { href: "/tenders", label: "Tenders & Procurement" },
  { href: "/conferences", label: "Conferences & Events" },
  { href: "/employers", label: "Post a job" },
  { href: "/work-with-us", label: "Work with us" },
];

// Job categories. The "value" must match the `category` column in Supabase exactly.
export const jobCategories = [
  { value: "renewable-energy", label: "Renewable energy" },
  { value: "green-construction", label: "Green construction" },
  { value: "rmg-sustainability", label: "RMG sustainability" },
  { value: "esg-green-finance", label: "ESG & green finance" },
  { value: "climate-smart-agriculture", label: "Climate-smart agriculture" },
  { value: "ngo-development", label: "NGOs & development" },
] as const;

export function categoryLabel(value: string) {
  return jobCategories.find((c) => c.value === value)?.label ?? value;
}

export const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Volunteer"];

export const experienceLevels = ["Entry", "Mid", "Senior"];

// Suggested locations for the job search box (people can still type any place).
export const popularLocations = [
  "Dhaka", "Chattogram", "Gazipur", "Narayanganj", "Khulna", "Rajshahi",
  "Sylhet", "Barishal", "Rangpur", "Mymensingh", "Cox's Bazar", "Remote",
];

export const tenderTypes = ["Tender", "RFP", "RFQ", "EOI"];
export const eventTypes = ["Conference", "Job fair", "Webinar", "Workshop", "Training"];
