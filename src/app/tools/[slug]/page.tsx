import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SoftLine } from "@/components/product-parts";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { Chip, formatDay, MadeByMe, priceLine, StaleNote } from "@/components/tool-parts";
import { AUDIENCE_LABELS, CATEGORY_LABELS } from "@/lib/directory-schema";
import { REPO_URL } from "@/lib/site";
import { getDirectory, ownTools, questions } from "@/services/directory";

export const dynamicParams = false;

export function generateStaticParams() {
  return getDirectory().tools.map((t) => ({ slug: t.slug }));
}

const find = (slug: string) => getDirectory().tools.find((t) => t.slug === slug) ?? null;

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = find((await params).slug);
  if (!tool) return { title: "Not found · Rutledge Logic Labs" };
  return {
    title: `${tool.name}: cost, what owners say, free options · Tool Finder`,
    description: `${tool.summary} ${priceLine(tool)}.`,
    alternates: { canonical: `/tools/${tool.slug}` },
  };
}

const toneLabel = { likes: "Likes", dislikes: "Dislikes", mixed: "Mixed" } as const;
const kindLabel = {
  reddit: "Reddit",
  "hacker-news": "Hacker News",
  forum: "Forum",
  "review-site": "Review site",
  news: "News",
  vendor: "Vendor",
  other: "Source",
} as const;

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const tool = find((await params).slug);
  if (!tool) notFound();
  const freeOptions = [
    ...ownTools(tool, getDirectory().jobs).map((t) => ({ ...t, kind: "rutledge" as const })),
    ...tool.free_options,
  ];
  const related = questions(getDirectory()).filter((q) => q.tools.some((t) => t.slug === tool.slug));
  const correction = `${REPO_URL}/issues/new?title=${encodeURIComponent(`Correction: ${tool.name}`)}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <Link className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href="/tools">
          ← Tool Finder
        </Link>
        <article className="mt-4 flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">{CATEGORY_LABELS[tool.category]}</p>
            <h1 className="text-3xl font-semibold md:text-4xl">{tool.name}</h1>
            <p className="text-lg">{tool.summary}</p>
            <p className="text-muted-foreground">
              Used by {tool.audiences.map((a) => AUDIENCE_LABELS[a].plural).join(", ")}.
            </p>
            <p>
              <a
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                href={tool.website}
                rel="noopener noreferrer nofollow"
              >
                {new URL(tool.website).hostname}
              </a>
            </p>
          </header>

          <section aria-labelledby="cost" className="flex flex-col gap-2 rounded-lg border bg-card p-4">
            <h2 id="cost" className="text-xl font-semibold">
              What it costs
            </h2>
            <div>
              <Chip>{priceLine(tool)}</Chip>
            </div>
            <p>{tool.pricing.summary}</p>
            <p className="text-sm text-muted-foreground">
              Checked {formatDay(tool.pricing.checked_on)} on{" "}
              <a className="underline underline-offset-4" href={tool.pricing.source_url} rel="noopener noreferrer nofollow">
                their pricing page
              </a>
              .
            </p>
            <StaleNote tool={tool} />
          </section>

          {tool.owners_say.length > 0 && (
            <section aria-labelledby="owners">
              <h2 id="owners" className="text-xl font-semibold">
                What owners say
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                In my words, from public posts. Each one links to where I read it.
              </p>
              <ul className="mt-3 flex flex-col gap-3">
                {tool.owners_say.map((o) => (
                  <li key={o.source_url + o.point} className="rounded-lg border bg-card p-3">
                    <p>
                      <span className="font-semibold">{toneLabel[o.tone]}:</span> {o.point}
                    </p>
                    <a
                      className="mt-1 inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
                      href={o.source_url}
                      rel="noopener noreferrer nofollow"
                    >
                      {kindLabel[o.source_kind]}, {formatDay(o.date)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {freeOptions.length > 0 && (
            <section aria-labelledby="free">
              <h2 id="free" className="text-xl font-semibold">
                Free options
              </h2>
              <ul className="mt-3 flex flex-col gap-3">
                {freeOptions.map((f) => (
                  <li key={f.url} className="flex flex-col gap-1 rounded-lg border bg-card p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
                        href={f.url}
                        rel={f.kind === "rutledge" ? undefined : "noopener noreferrer nofollow"}
                      >
                        {f.name}
                      </a>
                      {f.kind === "rutledge" && <MadeByMe />}
                    </div>
                    <p>{f.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {related.length > 0 && (
            <section aria-labelledby="related">
              <h2 id="related" className="text-xl font-semibold">
                Compared in
              </h2>
              <ul className="mt-2">
                {related.map((q) => (
                  <li key={q.slug}>
                    <Link
                      className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
                      href={`/ask/${q.slug}`}
                    >
                      {q.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-sm text-muted-foreground">
            Last updated {formatDay(tool.updated_on)}. Spot something wrong?{" "}
            <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={correction}>
              Tell me and I&apos;ll fix it
            </a>
          </p>
          <SoftLine />
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
