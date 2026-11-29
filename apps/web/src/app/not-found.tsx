import type { Metadata } from "next";
import Link from "next/link";
import { Label } from "@/components/Label";
import { TitleBlock } from "@/components/TitleBlock";

export const metadata: Metadata = { title: "Page not found — Daniel B. Benito" };

// Shown for any URL that doesn't match a page.
export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-24 sm:py-32">
      <Label>Error 404</Label>
      <div className="mt-5">
        <TitleBlock accent="bone" as="h1">Page not found</TitleBlock>
      </div>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-mute">
        There&rsquo;s nothing at this address. It may have moved, or the link may have a typo.
      </p>
      <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 font-mono text-sm uppercase tracking-widest">
        <Link href="/" className="text-voidauto underline decoration-voidauto/40 underline-offset-8 hover:decoration-voidauto">
          ← Home
        </Link>
        <Link href="/#work" className="text-mute underline decoration-rule underline-offset-8 hover:text-foreground">
          See the work
        </Link>
      </div>
    </main>
  );
}
