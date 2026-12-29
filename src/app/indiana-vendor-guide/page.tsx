import type { Metadata } from "next";
import Link from "next/link";
import { LegalNote } from "@/components/legal-note";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { CHECKER_HREF, FAQ_PATH, GUIDE_PATH, LAST_CHECKED, TOOL_FINDER_HREF } from "@/lib/vendor";
import { loadGuideHtml } from "@/services/vendor-content";

export const metadata: Metadata = {
  title: "How to become a home vendor in Indiana · Vendor guide",
  description:
    "How to become a home vendor in Indiana, plus farm stand and farmers market paths. General information last checked 2026-12-28. Not legal advice.",
  alternates: { canonical: GUIDE_PATH },
};

export default function GuidePage() {
  const html = loadGuideHtml();
  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">
          How to become a home vendor in Indiana
        </h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          A plain guide for Indiana home vendors, farm stands, and farmers markets. Last checked:{" "}
          {LAST_CHECKED}.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <LegalNote />
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          <Link
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
            href={FAQ_PATH}
          >
            Indiana vendor FAQs
          </Link>
          <Link
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
            href={CHECKER_HREF}
          >
            Do I qualify? checker
          </Link>
          <Link
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
            href={TOOL_FINDER_HREF}
          >
            Tool Finder
          </Link>
        </p>
        <article className="guide-prose mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <SiteFooter />
    </>
  );
}
