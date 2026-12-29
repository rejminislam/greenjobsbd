export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="bg-navy-50 py-12 sm:py-16">
      <div className="container-page max-w-md">
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          {intro && <p className="mt-1 text-sm text-slate-600">{intro}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
