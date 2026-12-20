import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  AUDIENCE_LABELS,
  bannedWordsSchema,
  jobsFileSchema,
  toolEntrySchema,
  type Audience,
  type Job,
  type OwnTool,
  type ToolEntry,
} from "@/lib/directory-schema";

/** A question page appears only once this many entries back it. */
export const QUESTION_THRESHOLD = 5;
/** Prices checked longer ago than this show an out-of-date note. */
export const STALE_DAYS = 120;
/** Quoted text longer than this many words is copying, not paraphrasing. */
export const MAX_QUOTE_WORDS = 15;

const RUTLEDGE_HOST = /(^|\.)rutledgelogic\.com$/;

export interface Directory {
  tools: ToolEntry[];
  jobs: Job[];
}

export interface Question {
  slug: string;
  job: Job;
  audience: Audience;
  title: string;
  tools: ToolEntry[];
}

export class ContentError extends Error {
  constructor(public problems: string[]) {
    super(`content has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  }
}

const readJson = (file: string): unknown => JSON.parse(readFileSync(file, "utf8"));

const isRutledgeUrl = (url: string) => RUTLEDGE_HOST.test(new URL(url).hostname);

/** Rules for jobs.json beyond the schema. */
export function checkJobs(jobs: Job[]): string[] {
  return jobs
    .filter((j) => !isRutledgeUrl(j.own_tool.url))
    .map((j) => `content/jobs.json: ${j.id}: own_tool must link to rutledgelogic.com`);
}

/** Every quality rule beyond the schema. Returns human-readable problems; empty means publishable. */
export function checkEntry(
  entry: ToolEntry,
  file: string,
  jobs: Job[],
  banned: string[],
  today: string,
): string[] {
  const problems: string[] = [];
  const where = (field: string) => `${file}: ${field}`;

  if (path.basename(file, ".json") !== entry.slug) problems.push(where(`slug "${entry.slug}" must match the file name`));

  const jobIds = new Set(jobs.map((j) => j.id));
  for (const j of entry.jobs) if (!jobIds.has(j)) problems.push(where(`jobs: unknown job "${j}" (add it to content/jobs.json first)`));

  const dates: [string, string][] = [
    ["pricing.checked_on", entry.pricing.checked_on],
    ["updated_on", entry.updated_on],
    ...entry.owners_say.map((o, i) => [`owners_say[${i}].date`, o.date] as [string, string]),
  ];
  for (const [field, d] of dates) if (d > today) problems.push(where(`${field} ${d} is in the future`));

  const texts: [string, string][] = [
    ["name", entry.name],
    ["summary", entry.summary],
    ["pricing.summary", entry.pricing.summary],
    ...entry.owners_say.map((o, i) => [`owners_say[${i}].point`, o.point] as [string, string]),
    ...entry.free_options.map((f, i) => [`free_options[${i}].note`, f.note] as [string, string]),
  ];
  for (const [field, value] of texts) {
    const lower = value.toLowerCase();
    for (const w of banned) {
      if (new RegExp(`\\b${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(lower)) {
        problems.push(where(`${field}: uses the banned word "${w}"`));
      }
    }
    for (const m of value.matchAll(/["“]([^"”]+)["”]/g)) {
      if (m[1]!.trim().split(/\s+/).length > MAX_QUOTE_WORDS) {
        problems.push(where(`${field}: quote over ${MAX_QUOTE_WORDS} words; paraphrase instead`));
      }
    }
    if (/(^|\s)u\/[A-Za-z0-9_-]+|(^|\s)@[A-Za-z0-9_]{2,}/.test(value)) {
      problems.push(where(`${field}: contains a username; leave people's names out`));
    }
  }

  entry.free_options.forEach((f, i) => {
    if (f.kind === "rutledge" && !isRutledgeUrl(f.url)) {
      problems.push(where(`free_options[${i}]: a "rutledge" option must link to rutledgelogic.com`));
    }
  });
  return problems;
}

/** Loads and checks everything under a content root. Throws ContentError listing every problem. */
export function loadDirectory(root: string, today = new Date().toISOString().slice(0, 10)): Directory {
  const problems: string[] = [];
  const jobs = jobsFileSchema.parse(readJson(path.join(root, "jobs.json")));
  const banned = bannedWordsSchema.parse(readJson(path.join(root, "agent", "banned-words.json")));

  problems.push(...checkJobs(jobs));

  const dir = path.join(root, "tools");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  const tools: ToolEntry[] = [];
  for (const f of files) {
    const file = `content/tools/${f}`;
    let json: unknown;
    try {
      json = readJson(path.join(dir, f));
    } catch {
      problems.push(`${file}: not valid JSON`);
      continue;
    }
    const parsed = toolEntrySchema.safeParse(json);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) problems.push(`${file}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
      continue;
    }
    problems.push(...checkEntry(parsed.data, file, jobs, banned, today));
    tools.push(parsed.data);
  }
  if (problems.length) throw new ContentError(problems);
  return { tools, jobs };
}

let cached: Directory | null = null;
/**
 * The site's directory, read once per server instance.
 * Test hook: DIRECTORY_FIXTURE=<content root> replaces content/. Ignored on Vercel.
 */
export function getDirectory(): Directory {
  const fixture = process.env.DIRECTORY_FIXTURE && !process.env.VERCEL ? process.env.DIRECTORY_FIXTURE : null;
  cached ??= loadDirectory(fixture ?? path.join(process.cwd(), "content"));
  return cached;
}

export function daysSince(date: string, today = new Date()): number {
  return Math.floor((today.getTime() - Date.parse(`${date}T00:00:00Z`)) / 86_400_000);
}

export function isStale(entry: ToolEntry, today = new Date()): boolean {
  return daysSince(entry.pricing.checked_on, today) > STALE_DAYS;
}

/** Most recently checked first, then name. */
export function sortTools(tools: ToolEntry[]): ToolEntry[] {
  return [...tools].sort(
    (a, b) => b.pricing.checked_on.localeCompare(a.pricing.checked_on) || a.name.localeCompare(b.name),
  );
}

/** Question pages: every job × audience pair with at least QUESTION_THRESHOLD entries. */
export function questions({ tools, jobs }: Directory): Question[] {
  const out: Question[] = [];
  for (const job of jobs) {
    for (const audience of Object.keys(AUDIENCE_LABELS) as Audience[]) {
      const matching = tools.filter((t) => t.jobs.includes(job.id) && t.audiences.includes(audience));
      if (matching.length < QUESTION_THRESHOLD) continue;
      out.push({
        slug: `${job.id}--${audience}`,
        job,
        audience,
        title: `What do ${AUDIENCE_LABELS[audience].plural} use to ${job.phrase}?`,
        tools: [...matching].sort(
          (a, b) =>
            Number(b.pricing.free_plan) - Number(a.pricing.free_plan) ||
            (a.pricing.from_usd_month ?? 0) - (b.pricing.from_usd_month ?? 0) ||
            a.name.localeCompare(b.name),
        ),
      });
    }
  }
  return out;
}

/** Ryan's live tools for an entry's jobs, so each one shows on every page it fits without being typed into entries. */
export function ownTools(entry: ToolEntry, jobs: Job[]): OwnTool[] {
  const listed = new Set(entry.free_options.map((f) => f.url));
  return jobs
    .filter((j) => entry.jobs.includes(j.id) && j.own_tool.live && !listed.has(j.own_tool.url))
    .map((j) => j.own_tool);
}

/** A factual answer built only from entry data, so it can't drift from what the entries say. */
export function answerFor(q: Question): string {
  const n = q.tools.length;
  const free = q.tools.filter((t) => t.pricing.free_plan);
  const priced = q.tools
    .filter((t) => t.pricing.from_usd_month !== null && t.pricing.from_usd_month > 0)
    .sort((a, b) => a.pricing.from_usd_month! - b.pricing.from_usd_month!);
  const parts = [`I've checked ${n} tools ${AUDIENCE_LABELS[q.audience].plural} use to ${q.job.phrase}.`];
  if (free.length) {
    parts.push(
      `${free.length} of them have no monthly fee (per-sale fees may still apply): ${free.map((t) => t.name).join(", ")}.`,
    );
  }
  if (priced[0]) {
    parts.push(`The lowest published monthly price is $${priced[0].pricing.from_usd_month} (${priced[0].name}).`);
  }
  const own = q.job.own_tool;
  if (own.live) parts.push(`I also make a free one, ${own.name}: ${own.note}`);
  return parts.join(" ");
}
