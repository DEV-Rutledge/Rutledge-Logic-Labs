import type { Metadata } from "next";
import { NicheHub } from "@/components/niche-hub";
import { SoftLine } from "@/components/product-parts";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  AUDIENCES,
  CATEGORIES,
  type Audience,
  type Category,
} from "@/lib/directory-schema";
import { leadsConfigured } from "@/lib/env";
import { CHECKER_PATH } from "@/lib/vendor";
import { getDirectory, questions, sortTools } from "@/services/directory";

export const metadata: Metadata = {
  title: "How to become a home vendor in Indiana · Checker and tools",
  description:
    "Check whether you may sell as an Indiana home vendor, then browse tools for home vendors, market vendors, homesteads, farms, and caterers. General information, not legal advice.",
  alternates: { canonical: CHECKER_PATH },
};

const pick = <T extends string>(list: readonly T[], v: string | string[] | undefined): T | null => {
  const s = Array.isArray(v) ? v[0] : v;
  return list.find((x) => x === s) ?? null; // unknown values fall back to All
};

function safeCatalog() {
  try {
    return getDirectory().tools.map((t) => ({
      name: t.name,
      slug: t.slug,
      jobs: t.jobs,
      summary: t.summary,
    }));
  } catch {
    return [];
  }
}

export default async function ToolsPage({ searchParams }: PageProps<"/tools">) {
  const sp = await searchParams;
  const audience = pick<Audience>(AUDIENCES, sp.for);
  const category = pick<Category>(CATEGORIES, sp.cat);
  const directory = getDirectory();
  const all = sortTools(directory.tools);
  const qs = questions(directory);

  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">
          How to become a home vendor in Indiana
        </h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          Start with the Do I qualify? checker, then browse Tool Finder for home vendors, market
          vendors, homesteads, farms, and caterers. I check every link and say where I found it.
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
          <NicheHub
            catalog={safeCatalog()}
            leadsAvailable={leadsConfigured()}
            tools={all}
            jobs={directory.jobs}
            questions={qs}
            urlAudience={audience}
            urlCategory={category}
          />
        )}
        <SoftLine />
      </main>
      <SiteFooter />
    </>
  );
}
