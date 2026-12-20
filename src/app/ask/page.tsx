import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getDirectory, QUESTION_THRESHOLD, questions } from "@/services/directory";

export const metadata: Metadata = {
  title: "Questions answered · Tool Finder",
  description: "Straight answers on what small food and farm businesses use, built from checked entries.",
  alternates: { canonical: "/ask" },
};

export default function AskIndex() {
  const qs = questions(getDirectory());
  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Questions answered</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          Each answer is built from at least {QUESTION_THRESHOLD} tools I&apos;ve checked, with the
          no-monthly-fee options first.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        {qs.length === 0 ? (
          <p>
            None yet. Answers appear once I&apos;ve checked enough tools.{" "}
            <Link className="font-medium text-primary underline underline-offset-4" href="/tools">
              Browse the Tool Finder
            </Link>
            .
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {qs.map((q) => (
              <li key={q.slug}>
                <Link
                  className="inline-flex min-h-11 items-center text-lg font-medium text-primary underline underline-offset-4"
                  href={`/ask/${q.slug}`}
                >
                  {q.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
