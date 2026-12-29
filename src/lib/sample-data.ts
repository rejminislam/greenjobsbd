import type { Course, GreenEvent, Job, Scholarship, Tender } from "./types";

// SAMPLE DATA, shown only while Supabase isn't connected yet,
// so you can see the site working on your computer straight away.
// These are not real listings. Real listings live in Supabase.

const created = "2026-12-21T00:00:00Z";

export const sampleJobs: Job[] = [
  {
    id: "sample-1",
    salary: "BDT 60,000–80,000 / month",
    experience_level: "Mid",
    title: "Solar Project Engineer (sample)",
    employer: "Sample Solar Ltd",
    category: "renewable-energy",
    job_type: "Full-time",
    location: "Dhaka",
    description:
      "Design and supervise rooftop solar installations for factories. This is a sample listing that shows how a job looks on the site.",
    apply_url: "https://example.com",
    deadline: "2027-01-31",
    source: "Sample",
    posted_by: null,
    created_at: created,
  },
  {
    id: "sample-2",
    salary: "Negotiable",
    experience_level: "Entry",
    title: "ESG Reporting Analyst (sample)",
    employer: "Sample Bank PLC",
    category: "esg-green-finance",
    job_type: "Full-time",
    location: "Dhaka",
    description:
      "Prepare sustainability and green finance reports for the bank's Sustainable Finance Unit.",
    apply_url: "https://example.com",
    deadline: "2027-02-15",
    source: "Sample",
    posted_by: null,
    created_at: created,
  },
  {
    id: "sample-3",
    salary: null,
    experience_level: "Mid",
    title: "Sustainability Compliance Officer (sample)",
    employer: "Sample Garments Ltd",
    category: "rmg-sustainability",
    job_type: "Full-time",
    location: "Gazipur",
    description: "Track energy, water and chemical use in a LEED-certified factory.",
    apply_url: "https://example.com",
    deadline: null,
    source: "Sample",
    posted_by: null,
    created_at: created,
  },
  {
    id: "sample-4",
    salary: "BDT 15,000 / month stipend",
    experience_level: "Entry",
    title: "Climate Resilience Intern (sample)",
    employer: "Sample Development NGO",
    category: "ngo-development",
    job_type: "Internship",
    location: "Khulna",
    description: "Support field surveys on a coastal climate adaptation programme.",
    apply_url: "https://example.com",
    deadline: "2027-01-20",
    source: "Sample",
    posted_by: null,
    created_at: created,
  },
];

export const sampleCourses: Course[] = [
  {
    id: "sample-c1",
    title: "Introduction to Climate Change (sample)",
    provider: "Sample Learning Platform",
    topic: "Climate basics",
    mode: "Online",
    cost: "Free",
    description: "A short self-paced course on the basics of climate change.",
    url: "https://example.com",
    created_at: created,
  },
  {
    id: "sample-c2",
    title: "Solar PV Installation Basics (sample)",
    provider: "Sample Training Institute",
    topic: "Renewable energy",
    mode: "In person",
    cost: "BDT 5,000",
    description: "Hands-on training in installing and maintaining solar panels.",
    url: "https://example.com",
    created_at: created,
  },
];

export const sampleScholarships: Scholarship[] = [
  {
    id: "sample-s1",
    title: "Master's in Environmental Management (sample)",
    provider: "Sample Scholarship Fund",
    level: "Master's",
    country: "Germany",
    funding: "Fully funded",
    description: "Covers tuition, living costs and travel.",
    url: "https://example.com",
    deadline: "2027-03-01",
    created_at: created,
  },
];

export const sampleTenders: Tender[] = [
  {
    id: "sample-t1",
    title: "Supply and installation of rooftop solar systems (sample)",
    buyer: "Sample Public Agency",
    tender_type: "Tender",
    category: "renewable-energy",
    location: "Dhaka",
    description: "Example notice that shows how tenders look on the site.",
    url: "https://example.com",
    deadline: "2027-02-15",
    created_at: created,
  },
  {
    id: "sample-t2",
    title: "Energy audit services for garment factories (sample)",
    buyer: "Sample Industry Association",
    tender_type: "RFP",
    category: "rmg-sustainability",
    location: "Gazipur",
    description: null,
    url: "https://example.com",
    deadline: "2027-02-28",
    created_at: created,
  },
];

export const sampleEvents: GreenEvent[] = [
  {
    id: "sample-e1",
    title: "Green Job Festival (sample)",
    organiser: "GreenJobsBD",
    event_type: "Job fair",
    location: "University campus, Dhaka",
    is_online: false,
    start_date: "2027-04-15",
    end_date: null,
    description: "Meet green employers, join skills workshops and get your CV reviewed.",
    url: null,
    created_at: created,
  },
  {
    id: "sample-e2",
    title: "Careers in ESG and green finance (sample webinar)",
    organiser: "Sample Organisation",
    event_type: "Webinar",
    location: null,
    is_online: true,
    start_date: "2027-02-10",
    end_date: null,
    description: "Hear from sustainable finance professionals about how to get started.",
    url: "https://example.com",
    created_at: created,
  },
];
