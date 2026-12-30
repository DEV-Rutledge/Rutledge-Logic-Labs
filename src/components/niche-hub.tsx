"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { QualifyChecker } from "@/components/checker/qualify-checker";
import { FilterLinks, ToolCard } from "@/components/tool-parts";
import {
  honorStandFits,
  segmentsForOutcomes,
  toolMatchesSegments,
} from "@/lib/checker-segments";
import {
  AUDIENCE_LABELS,
  CATEGORY_LABELS,
  type Audience,
  type Category,
  type Job,
  type ToolEntry,
} from "@/lib/directory-schema";
import { HONOR_STAND, MARKET_DAY } from "@/lib/free-tools";
import { FAQ_PATH, GUIDE_PATH } from "@/lib/vendor";
import { LABEL_MAKER_PATH } from "@/services/label-maker/types";
import type { CheckerReport } from "@/services/checker/types";
import type { Question } from "@/services/directory";

export function NicheHub({
  catalog,
  leadsAvailable,
  tools,
  jobs,
  questions,
  urlAudience,
  urlCategory,
}: {
  catalog: { name: string; slug: string; jobs: string[]; summary: string }[];
  leadsAvailable: boolean;
  tools: ToolEntry[];
  jobs: Job[];
  questions: Question[];
  urlAudience: Audience | null;
  urlCategory: Category | null;
}) {
  const [checkerSegments, setCheckerSegments] = useState<Audience[] | null>(null);

  const onReport = useCallback((report: CheckerReport | null) => {
    if (!report) {
      setCheckerSegments(null);
      return;
    }
    const outcomes = [...report.cards.map((c) => c.outcome), ...(report.tax ? [report.tax.outcome] : [])];
    const next = segmentsForOutcomes(outcomes);
    setCheckerSegments(next);
    window.requestAnimationFrame(() => {
      document.getElementById("tool-finder")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const audiences = AUDIENCES_PRESENT(tools);
  const categories = CATEGORIES_PRESENT(tools);
  const standJob = jobs.find((j) => j.id === "take-payments-unattended");
  const marketJob = jobs.find((j) => j.id === "track-sales");
  const honorFromJobs =
    standJob?.own_tool.live && standJob.own_tool.name === HONOR_STAND.name ? standJob.own_tool : null;
  const marketLive = marketJob?.own_tool.live ?? false;

  const shown = useMemo(() => {
    return tools.filter((t) => {
      if (urlCategory && t.category !== urlCategory) return false;
      if (checkerSegments && checkerSegments.length > 0) {
        return toolMatchesSegments(t.audiences, checkerSegments);
      }
      if (urlAudience && !t.audiences.includes(urlAudience)) return false;
      return true;
    });
  }, [tools, urlAudience, urlCategory, checkerSegments]);

  const showHonor = Boolean(honorFromJobs) && honorStandFits(checkerSegments);
  const segmentNote =
    checkerSegments && checkerSegments.length > 0
      ? checkerSegments.map((s) => AUDIENCE_LABELS[s].chip).join(", ")
      : null;

  return (
    <>
      <QualifyChecker catalog={catalog} leadsAvailable={leadsAvailable} onReport={onReport} />

      <p className="flex flex-wrap gap-x-4 gap-y-1">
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
          href={LABEL_MAKER_PATH}
        >
          Indiana label maker
        </Link>
      </p>

      <section id="tool-finder" aria-labelledby="tool-finder-heading" className="scroll-mt-6 flex flex-col gap-8">
        <div>
          <h2 id="tool-finder-heading" className="text-2xl font-semibold">
            Tool Finder
          </h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Software market vendors, home vendors, homesteads, farms, and caterers use, with the free
            option when I have one. After the checker, I scroll here and show the matching tools.
          </p>
        </div>

        {showHonor && honorFromJobs && (
          <article
            aria-labelledby="honor-stand-heading"
            className="rounded-xl border border-primary/30 bg-card p-5"
          >
            <p className="text-sm font-medium text-muted-foreground">Made by me</p>
            <h3 id="honor-stand-heading" className="mt-1 text-xl font-semibold">
              {HONOR_STAND.name}
            </h3>
            <p className="mt-2">{honorFromJobs.note}</p>
            <p className="mt-2 text-sm text-muted-foreground">{HONOR_STAND.intent}</p>
            <p className="mt-3">
              <a
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                href={HONOR_STAND.url}
              >
                Open {HONOR_STAND.name}
              </a>
            </p>
          </article>
        )}

        {marketLive && marketJob && (!checkerSegments || checkerSegments.includes("market-vendor")) && (
          <p>
            <a
              className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
              href={MARKET_DAY.url}
            >
              {MARKET_DAY.name}
            </a>
            <span className="text-muted-foreground"> — {marketJob.own_tool.note}</span>
          </p>
        )}

        {questions.length > 0 && (
          <section aria-labelledby="questions">
            <h2 id="questions" className="text-2xl font-semibold">
              Questions answered
            </h2>
            <ul className="mt-3 flex flex-col gap-1">
              {questions.map((q) => (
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
          {segmentNote && (
            <p>
              Showing tools for {segmentNote}.{" "}
              <button
                type="button"
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                onClick={() => setCheckerSegments(null)}
              >
                See all tools
              </button>
            </p>
          )}
          {audiences.length > 1 && (
            <FilterLinks
              label="Filter by who it's for"
              param="for"
              active={checkerSegments ? null : urlAudience}
              base={{ cat: urlCategory }}
              options={audiences.map((a) => ({ value: a, label: AUDIENCE_LABELS[a].chip }))}
            />
          )}
          {categories.length > 1 && (
            <FilterLinks
              label="Filter by category"
              param="cat"
              active={urlCategory}
              base={{ for: checkerSegments ? null : urlAudience }}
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
      </section>
    </>
  );
}

function AUDIENCES_PRESENT(tools: ToolEntry[]): Audience[] {
  const order: Audience[] = [
    "restaurant",
    "market-vendor",
    "home-vendor",
    "homestead",
    "caterer",
    "farm",
    "ag-business",
  ];
  return order.filter((a) => tools.some((t) => t.audiences.includes(a)));
}

function CATEGORIES_PRESENT(tools: ToolEntry[]): Category[] {
  const seen: Category[] = [];
  for (const t of tools) {
    if (!seen.includes(t.category)) seen.push(t.category);
  }
  return seen;
}
