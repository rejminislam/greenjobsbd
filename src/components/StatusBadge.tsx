const styles: Record<string, string> = {
  pending: "bg-accent-100 text-accent-700",
  approved: "bg-brand-50 text-brand-800",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  submitted: "bg-navy-50 text-navy-700",
  reviewed: "bg-teal-50 text-teal-700",
  shortlisted: "bg-brand-50 text-brand-800",
  hired: "bg-brand-600 text-white",
};

const labels: Record<string, string> = {
  pending: "Awaiting approval",
  approved: "Live",
  rejected: "Not approved",
  submitted: "Submitted",
  reviewed: "Reviewed",
  shortlisted: "Shortlisted",
  hired: "Hired",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${styles[status] ?? ""}`}>{labels[status] ?? status}</span>;
}
