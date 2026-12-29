import type { Metadata } from "next";
import Link from "next/link";
import { LegalNote } from "@/components/legal-note";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { JsonLd } from "@/components/tool-parts";
import { CHECKER_HREF, FAQ_PATH, GUIDE_PATH, LAST_CHECKED, TOOL_FINDER_HREF } from "@/lib/vendor";
import { faqJsonLd, loadFaqIntroHtml, loadFaqs } from "@/services/vendor-content";

export const metadata: Metadata = {
  title: "Indiana vendor FAQs · Rutledge Logic Labs",
  description:
    "Answers to common Indiana farm stand, farmers market, and home vendor questions, with official sources. Not legal advice.",
  alternates: { canonical: FAQ_PATH },
};

export default function FaqPage() {
  const faqs = loadFaqs();
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Indiana vendor FAQs</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          {faqs.length} questions about selling food in Indiana. Last checked: {LAST_CHECKED}.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <LegalNote />
        <div className="guide-prose mt-4" dangerouslySetInnerHTML={{ __html: loadFaqIntroHtml() }} />
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={GUIDE_PATH}>
            Read the full vendor guide
          </Link>
          <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={CHECKER_HREF}>
            Do I qualify? checker
          </Link>
          <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={TOOL_FINDER_HREF}>
            Tool Finder
          </Link>
        </p>
        <ol className="mt-8 flex flex-col gap-8">
          {faqs.map((faq, i) => (
            <li key={faq.id} id={faq.id} className="scroll-mt-6">
              <h2 className="text-xl font-semibold">
                {i + 1}. {faq.question}
              </h2>
              <div className="guide-prose mt-3" dangerouslySetInnerHTML={{ __html: faq.answerHtml }} />
              <p className="mt-2 text-sm text-muted-foreground">Last checked: {faq.lastChecked}</p>
              <p className="mt-1">
                Guide:{" "}
                <Link className="font-medium text-primary underline underline-offset-4" href={faq.guideHref}>
                  {faq.guideLabel}
                </Link>
              </p>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
