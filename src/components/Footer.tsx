import Link from "next/link";
import { isPlaceholder, mainNav, moreNav, site } from "@/lib/site";
import { Editable } from "./Editable";
import { NewsletterForm } from "./NewsletterForm";

const socialLabels: Record<string, string> = { facebook: "Facebook", linkedin: "LinkedIn", instagram: "Instagram" };

export function Footer() {
  const socials = Object.entries(site.social).filter(([, url]) => url);

  return (
    <footer className="mt-16 border-t border-slate-200 bg-navy-900 text-navy-50">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold">{site.name}</p>
          <p className="mt-2 text-sm text-navy-100">{site.tagline}.</p>
          <p className="mt-2 text-sm text-navy-200">A {site.organisation} initiative.</p>
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-4 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} className="hover:underline" target="_blank" rel="noopener noreferrer">
                    <Editable flagged={isPlaceholder(url)}>{socialLabels[name] ?? name}</Editable>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          {[...mainNav, ...moreNav].map((item) => (
            <Link key={item.href} href={item.href} className="text-navy-100 hover:text-teal-300">
              {item.label}
            </Link>
          ))}
        </nav>

        <div>
          <p className="font-semibold">Get new green jobs by email</p>
          <p className="mt-1 text-sm text-navy-200">One short email a week. Unsubscribe any time.</p>
          <div className="mt-3">
            <NewsletterForm dark />
          </div>
        </div>
      </div>
      <div className="border-t border-navy-800">
        <p className="container-page py-4 text-xs text-navy-200">
          {site.name} by {site.organisation} · <a href={`mailto:${site.contactEmail}`} className="hover:underline"><Editable flagged={isPlaceholder(site.contactEmail)}>{site.contactEmail}</Editable></a>
        </p>
      </div>
    </footer>
  );
}
