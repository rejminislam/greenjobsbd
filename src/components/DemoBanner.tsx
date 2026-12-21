import Link from "next/link";

/** Shown on pages that are previews of features coming at the public launch. */
export function DemoBanner({ what }: { what: string }) {
  return (
    <div className="border-b border-accent-500/30 bg-accent-100">
      <p className="container-page py-3 text-sm text-accent-700">
        <strong>Preview:</strong> {what} is coming in early 2027. This page shows how it will work.{" "}
        <Link href="/work-with-us" className="font-semibold underline">
          Get in touch
        </Link>{" "}
        to take part early.
      </p>
    </div>
  );
}
