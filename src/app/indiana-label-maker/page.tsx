import type { Metadata } from "next";
import Link from "next/link";
import { LabelMaker } from "@/components/label-maker/label-maker";
import { LegalNote } from "@/components/legal-note";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { CHECKER_HREF, FAQ_PATH, GUIDE_PATH, LAST_CHECKED } from "@/lib/vendor";
import { LABEL_MAKER_PATH } from "@/services/label-maker/types";

export const metadata: Metadata = {
  title: "Indiana food label maker · Home-based and homestead labels",
  description:
    "Make a printable Indiana home-based or homestead food label with the required statement at 10-point type or larger. General information, not legal advice.",
  alternates: { canonical: LABEL_MAKER_PATH },
};

export default function LabelMakerPage() {
  return (
    <div className="label-maker-root">
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Indiana food label maker</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          Fill in your product details and print a label for a home-based vendor or a homestead vendor
          or small farm. I built this as a helper. It is not legal advice.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <div className="no-print">
          <LegalNote>
            This is a helper, not legal advice. Confirm the label with your county health department
            or IDOH before you print a large batch.
          </LegalNote>
          <p className="mt-3 text-sm text-muted-foreground">Last checked: {LAST_CHECKED}.</p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
            <Link
              className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
              href={GUIDE_PATH}
            >
              Indiana vendor guide
            </Link>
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
              href="/tools"
            >
              Tool Finder
            </Link>
          </p>
        </div>
        <div className="mt-8">
          <LabelMaker />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
