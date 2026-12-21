// A coloured square with the employer's initials, in place of a company logo.
const colours = [
  "bg-brand-100 text-brand-800",
  "bg-teal-100 text-teal-700",
  "bg-navy-100 text-navy-800",
  "bg-accent-100 text-accent-700",
];

export function CompanyAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const colour = colours[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % colours.length];
  const box = size === "lg" ? "h-16 w-16 text-xl" : "h-12 w-12 text-base";
  return (
    <div aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-lg font-bold ${box} ${colour}`}>
      {initials || "?"}
    </div>
  );
}
