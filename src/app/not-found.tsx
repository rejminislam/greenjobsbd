import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 text-slate-600">This page may have moved, or the job may have closed.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/jobs" className="btn-primary">Browse jobs</Link>
        <Link href="/" className="btn-secondary">Home</Link>
      </div>
    </div>
  );
}
