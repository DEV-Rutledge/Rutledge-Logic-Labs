import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SoftLine } from "@/components/product-parts";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { Chip, JsonLd, MadeByMe, priceLine, StaleNote } from "@/components/tool-parts";
import { SITE_URL } from "@/lib/site";
import { answerFor, getDirectory, questions } from "@/services/directory";

export const dynamicParams = false;

export function generateStaticParams() {
  return questions(getDirectory()).map((q) => ({ slug: q.slug }));
}

const find = (slug: string) => questions(getDirectory()).find((q) => q.slug === slug) ?? null;

export async function generateMetadata({ params }: PageProps<"/ask/[slug]">): Promise<Metadata> {
  const q = find((await params).slug);
  if (!q) return { title: "Not found · Rutledge Logic Labs" };
  return {
    title: `${q.title} · Tool Finder`,
    description: answerFor(q),
    alternates: { canonical: `/ask/${q.slug}` },
  };
}

export default async function QuestionPage({ params }: PageProps<"/ask/[slug]">) {
  const q = find((await params).slug);
  if (!q) notFound();
  const answer = answerFor(q);
  const rutledge = q.tools
    .flatMap((t) => t.free_options)
    .filter((f, i, all) => f.kind === "rutledge" && all.findIndex((x) => x.url === f.url) === i);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: `${SITE_URL}/ask/${q.slug}`,
          mainEntity: [
            {
              "@type": "Question",
              name: q.title,
              acceptedAnswer: { "@type": "Answer", text: `${answer} ${q.job.intro}` },
            },
          ],
        }}
      />
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <Link className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href="/tools">
          ← Tool Finder
        </Link>
        <article className="mt-4 flex flex-col gap-6">
          <h1 className="text-3xl font-semibold md:text-4xl">{q.title}</h1>
          <p className="text-lg">{answer}</p>
          <p className="text-muted-foreground">{q.job.intro}</p>

          <section aria-labelledby="compare">
            <h2 id="compare" className="text-xl font-semibold">
              The options, no-monthly-fee first
            </h2>
            <ol className="mt-3 flex flex-col gap-3">
              {q.tools.map((t) => (
                <li key={t.slug} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/tools/${t.slug}`}
                      className="inline-flex min-h-11 items-center text-lg font-semibold text-primary underline underline-offset-4"
                    >
                      {t.name}
                    </Link>
                    <Chip>{priceLine(t)}</Chip>
                  </div>
                  <p>{t.summary}</p>
                  <StaleNote tool={t} />
                </li>
              ))}
            </ol>
          </section>

          {rutledge.length > 0 && (
            <section aria-labelledby="mine" className="rounded-lg border bg-card p-4">
              <h2 id="mine" className="flex flex-wrap items-center gap-2 text-xl font-semibold">
                Free from me <MadeByMe />
              </h2>
              <ul className="mt-2">
                {rutledge.map((f) => (
                  <li key={f.url}>
                    <a className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4" href={f.url}>
                      {f.name}
                    </a>
                    <p>{f.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <SoftLine />
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
