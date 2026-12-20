import type { Metadata } from "next";
import Link from "next/link";
import { SoftLine } from "@/components/product-parts";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FilterLinks, ToolCard } from "@/components/tool-parts";
import {
  AUDIENCE_LABELS,
  AUDIENCES,
  CATEGORIES,
  CATEGORY_LABELS,
  type Audience,
  type Category,
} from "@/lib/directory-schema";
import { getDirectory, questions, sortTools } from "@/services/directory";

export const metadata: Metadata = {
  title: "Tool Finder · Rutledge Logic Labs",
  description:
    "The software restaurants, market vendors, farms and home food businesses actually use: what it costs, what owners say, and the free option.",
  alternates: { canonical: "/tools" },
};

const pick = <T extends string>(list: readonly T[], v: string | string[] | undefined): T | null => {
  const s = Array.isArray(v) ? v[0] : v;
  return list.find((x) => x === s) ?? null; // unknown values fall back to All
};

export default async function ToolsPage({ searchParams }: PageProps<"/tools">) {
  const sp = await searchParams;
  const audience = pick<Audience>(AUDIENCES, sp.for);
  const category = pick<Category>(CATEGORIES, sp.cat);
  const directory = getDirectory();
  const all = sortTools(directory.tools);
  const shown = all.filter(
    (t) => (!audience || t.audiences.includes(audience)) && (!category || t.category === category),
  );
  const audiences = AUDIENCES.filter((a) => all.some((t) => t.audiences.includes(a)));
  const categories = CATEGORIES.filter((c) => all.some((t) => t.category === c));
  const qs = questions(directory);

  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Tool Finder</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          The software small food and farm businesses actually use, what it costs, what owners say
          about it, and the free option. I check every price and link every claim to where I found it.
        </p>
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-10">
        {all.length === 0 ? (
          <section aria-labelledby="soon">
            <h2 id="soon" className="text-2xl font-semibold">
              The first entries land Monday
            </h2>
            <p className="mt-2 max-w-prose">
              I&apos;m starting with how market vendors take card payments at self-serve stands.
            </p>
          </section>
        ) : (
          <>
            {qs.length > 0 && (
              <section aria-labelledby="questions">
                <h2 id="questions" className="text-2xl font-semibold">
                  Questions answered
                </h2>
                <ul className="mt-3 flex flex-col gap-1">
                  {qs.map((q) => (
                    <li key={q.slug}>
                      <Link
                        href={`/ask/${q.slug}`}
                        className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                      >
                        {q.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="all-tools" className="flex flex-col gap-4">
              <h2 id="all-tools" className="text-2xl font-semibold">
                All tools, most recently checked first
              </h2>
              {audiences.length > 1 && (
                <FilterLinks
                  label="Filter by who it's for"
                  param="for"
                  active={audience}
                  base={{ cat: category }}
                  options={audiences.map((a) => ({ value: a, label: AUDIENCE_LABELS[a].chip }))}
                />
              )}
              {categories.length > 1 && (
                <FilterLinks
                  label="Filter by category"
                  param="cat"
                  active={category}
                  base={{ for: audience }}
                  options={categories.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))}
                />
              )}
              {shown.length === 0 ? (
                <p>
                  Nothing here yet for that combination.{" "}
                  <Link className="font-medium text-primary underline underline-offset-4" href="/tools">
                    See all tools
                  </Link>
                  .
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {shown.map((t) => (
                    <ToolCard key={t.slug} tool={t} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
        <SoftLine />
      </main>
      <SiteFooter />
    </>
  );
}
