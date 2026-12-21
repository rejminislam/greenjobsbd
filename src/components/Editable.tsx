/**
 * Wraps text that still has a placeholder value. It shows with a yellow
 * highlight until you replace the value in src/lib/site.ts.
 */
export function Editable({ flagged, children }: { flagged: boolean; children: React.ReactNode }) {
  if (!flagged) return <>{children}</>;
  return (
    <mark className="rounded bg-yellow-300 px-1 text-slate-900" title="Placeholder: edit in src/lib/site.ts">
      {children}
    </mark>
  );
}
