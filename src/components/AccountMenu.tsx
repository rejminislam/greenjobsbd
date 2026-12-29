"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logOut } from "@/app/auth/actions";

export function AccountMenu({ name, role }: { name: string; role: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside the menu
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const close = () => setOpen(false);
  const item = "block rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-teal-50 hover:text-teal-700";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800 text-sm font-bold text-white ring-2 ring-transparent transition hover:ring-teal-400 hover:shadow-[0_0_14px_2px] hover:shadow-teal-400/50"
        title={name}
      >
        {initials || "?"}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-surface p-2 shadow-lg">
          <p className="truncate px-3 py-2 text-xs text-slate-500">Signed in as <strong className="text-ink">{name}</strong></p>
          <Link href="/account" onClick={close} className={item} role="menuitem">My account</Link>
          {role === "admin" && <Link href="/admin" onClick={close} className={item} role="menuitem">Admin dashboard</Link>}
          {role === "recruiter" && <Link href="/employers" onClick={close} className={item} role="menuitem">Post a job</Link>}
          {role === "applicant" && <Link href="/jobs" onClick={close} className={item} role="menuitem">Find a job</Link>}
          <form action={logOut}>
            <button type="submit" className={`${item} w-full text-left`} role="menuitem">Log out</button>
          </form>
        </div>
      )}
    </div>
  );
}
