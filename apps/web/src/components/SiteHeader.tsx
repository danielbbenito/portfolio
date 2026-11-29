import Link from "next/link";
import { TrackedLink } from "@/components/TrackedLink";
import { RESUME_URL } from "@/lib/site";

// Shared top bar. Links start with "/" so they work from any page, not just the homepage.
export function SiteHeader() {
  return (
    <header className="border-b border-rule">
      {/* Phones: name on one line, links below it. From sm up: one row. */}
      <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4 font-mono text-xs uppercase tracking-widest sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="whitespace-nowrap text-foreground hover:text-voidauto focus-visible:text-voidauto">
          Daniel B. Benito
        </Link>
        <ul className="flex gap-5 whitespace-nowrap text-mute">
          <li><Link href="/#work" className="hover:text-foreground">Work</Link></li>
          <li><Link href="/#about" className="hover:text-foreground">About</Link></li>
          <li><Link href="/#contact" className="hover:text-foreground">Contact</Link></li>
          <li>
            <TrackedLink
              href={RESUME_URL}
              download
              event="resume_downloaded"
              eventProps={{ from: "header" }}
              className="text-foreground hover:text-voidauto"
            >
              Résumé ↓
            </TrackedLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
