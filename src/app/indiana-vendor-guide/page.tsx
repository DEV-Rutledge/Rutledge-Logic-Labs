import type { Metadata } from "next";
import Link from "next/link";
import { LegalNote } from "@/components/legal-note";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FAQ_PATH, GUIDE_PATH, LAST_CHECKED } from "@/lib/vendor";
import { loadGuideHtml } from "@/services/vendor-content";

export const metadata: Metadata = {
  title: "Indiana vendor guide · Rutledge Logic Labs",
  description:
    "How to become an Indiana farm stand, farmers market, or home vendor. General information last checked 2026-12-28. Not legal advice.",
  alternates: { canonical: GUIDE_PATH },
};

export default function GuidePage() {
  const html = loadGuideHtml();
  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Indiana vendor guide</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          How to become an Indiana farm stand, farmers market or home vendor. Last checked: {LAST_CHECKED}.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <LegalNote />
        <p className="mt-4">
          <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={FAQ_PATH}>
            Indiana vendor FAQs
          </Link>
          {" · "}
          <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href="/#checker">
            Do I qualify? checker
          </Link>
        </p>
        <article
          className="guide-prose mt-8"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
