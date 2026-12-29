import Link from "next/link";
import { FOLLOW_LINKS, GITHUB_ORG_URL } from "@/lib/site";
import { CHECKER_HREF, FAQ_PATH, GUIDE_PATH, PRIVACY_PATH } from "@/lib/vendor";

export function FollowLinks() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Follow along">
      {FOLLOW_LINKS.map((l) => (
        <li key={l.href}>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={l.href}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header>
      <div className="band-dark px-5 py-12 md:py-16">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-lavender">
            Rutledge Logic Labs
          </Link>
          <nav aria-label="Site" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link href={CHECKER_HREF} className="inline-flex min-h-11 items-center text-lavender underline underline-offset-4">
              Do I qualify?
            </Link>
            <Link href={GUIDE_PATH} className="inline-flex min-h-11 items-center text-lavender underline underline-offset-4">
              Indiana vendor guide
            </Link>
            <Link href={FAQ_PATH} className="inline-flex min-h-11 items-center text-lavender underline underline-offset-4">
              FAQs
            </Link>
            <Link href="/tools" className="inline-flex min-h-11 items-center text-lavender underline underline-offset-4">
              Tool Finder
            </Link>
          </nav>
          {children}
        </div>
      </div>
      <div className="prism-rule" />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="band-dark mt-auto px-5 py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Built by Ryan at Rutledge Logic. Everything here is MIT licensed.{" "}
          <a className="underline underline-offset-4" href={GITHUB_ORG_URL}>
            Source on GitHub
          </a>
          .{" "}
          <Link className="underline underline-offset-4" href="/tools">
            Tool Finder
          </Link>
          {" · "}
          <Link className="underline underline-offset-4" href={GUIDE_PATH}>
            Indiana vendor guide
          </Link>
          {" · "}
          <Link className="underline underline-offset-4" href={FAQ_PATH}>
            FAQs
          </Link>
          {" · "}
          <Link className="underline underline-offset-4" href={PRIVACY_PATH}>
            Privacy
          </Link>
          .
        </p>
        <div className="text-sm">
          <p className="text-muted-foreground">Follow along</p>
          <FollowLinks />
        </div>
      </div>
    </footer>
  );
}
