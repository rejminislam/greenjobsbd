import Link from "next/link";
import { Suspense } from "react";
import { displayName, getCurrentUser } from "@/lib/auth";
import { mainNav, moreNav } from "@/lib/site";
import { AccountMenu } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-surface/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold text-ink">
          <Logo />
          <span className="text-lg"><span className="text-brand-600">Green</span>Jobs<span className="text-teal-600">BD</span></span>
        </Link>

        {/* Main menu, centred in the space between the logo and the account area */}
        <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link px-2.5 xl:px-3">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          <Suspense fallback={<AccountButtons role={null} name={null} />}>
            <AccountArea />
          </Suspense>
          <MobileMenu items={[...mainNav, ...moreNav]} />
        </div>
      </div>
    </header>
  );
}

// Reads the login, so it loads just after the rest of the header.
async function AccountArea() {
  const user = await getCurrentUser();
  return <AccountButtons role={user?.profile.role ?? null} name={user ? displayName(user) : null} />;
}

function AccountButtons({ role, name }: { role: string | null; name: string | null }) {
  // Job seekers and visitors see "Find a job"; recruiters and admins see "Post a job".
  const hiring = role === "recruiter" || role === "admin";
  return (
    <>
      <Link href={hiring ? "/employers" : "/jobs"} className="btn-primary hidden sm:inline-flex">
        {hiring ? "Post a job" : "Find a job"}
      </Link>
      {name && role ? (
        <AccountMenu name={name} role={role} />
      ) : (
        <Link href="/login" className="btn-secondary gap-1.5" aria-label="Log in or sign up">
          <PersonIcon />
          <span className="hidden sm:inline">Log in</span>
        </Link>
      )}
    </>
  );
}

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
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
