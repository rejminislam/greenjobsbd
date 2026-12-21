"use client";

import Link from "next/link";
import { useState } from "react";
import { mainNav, moreNav } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-navy-800" onClick={close}>
          <Logo />
          <span className="text-lg"><span className="text-brand-600">Green</span>Jobs<span className="text-teal-600">BD</span></span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium lg:flex" aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className="text-navy-800 hover:text-brand-700">
              {item.label}
            </Link>
          ))}
          <Link href="/employers" className="btn-primary">
            Post a job
          </Link>
        </nav>

        <button
          type="button"
          className="btn border border-slate-300 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="border-t border-slate-200 bg-white lg:hidden" aria-label="Mobile">
          <ul className="container-page grid gap-1 py-3">
            {[...mainNav, ...moreNav].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-brand-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

// Placeholder logo: a simple leaf. Replace with your real logo file later
// (put logo.svg in the /public folder and use <img src="/logo.svg" />).
function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" className="text-brand-600">
      <path
        fill="currentColor"
        d="M20 3c-8 0-14 4-15 11-.2 1.6.2 3.3 1 4.6L3.3 21.3l1.4 1.4 2.7-2.7c1.3.8 3 1.2 4.6 1 7-1 11-7 11-15V3h-3zm-8 15.9c-1 .1-2-.1-2.9-.5L15 12.6 13.6 11.2l-5.7 5.7c-.4-.9-.6-1.9-.5-2.9C8.3 8.6 12.5 5.5 19 5.1c-.4 6.5-3.5 10.7-7 13.8z"
      />
    </svg>
  );
}
