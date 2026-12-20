import { mkdtempSync, cpSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { toolEntrySchema, type ToolEntry } from "@/lib/directory-schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- tests mutate entries freely
type Loose = Record<string, any>;
import {
  answerFor,
  checkEntry,
  checkJobs,
  ContentError,
  isStale,
  loadDirectory,
  ownTools,
  questions,
  sortTools,
} from "@/services/directory";

const FIXTURE = path.join(import.meta.dirname, "..", "fixtures", "directory");
const TODAY = "2026-12-20";
const dir = () => loadDirectory(FIXTURE, TODAY);
const entry = (): ToolEntry => structuredClone(dir().tools.find((t) => t.slug === "alpha-pay")!);
const check = (e: ToolEntry, file = "content/tools/alpha-pay.json") =>
  checkEntry(e, file, dir().jobs, ["seamless", "game-changer"], TODAY);

describe("the real content (criterion 2)", () => {
  it("passes every schema and quality rule", () => {
    expect(() => loadDirectory(path.join(process.cwd(), "content"))).not.toThrow();
  });
});

describe("schema", () => {
  it("accepts the fixtures", () => {
    expect(dir().tools).toHaveLength(6);
  });

  it.each([
    ["an http source", (e: Loose) => (e.pricing.source_url = "http://example.com")],
    ["an unknown audience", (e: Loose) => (e.audiences = ["dentist"])],
    ["an unknown field", (e: Loose) => (e.rating = 5)],
    ["a long summary", (e: Loose) => (e.summary = "x".repeat(241))],
    ["no audiences", (e: Loose) => (e.audiences = [])],
    ["a bad date", (e: Loose) => (e.updated_on = "Dec 1")],
    ["a credentialed URL", (e: Loose) => (e.website = "https://a:b@x.example.com")],
  ])("rejects %s", (_label, mutate) => {
    const e = entry() as unknown as Loose;
    mutate(e);
    expect(toolEntrySchema.safeParse(e).success).toBe(false);
  });
});

describe("quality rules (criterion 2)", () => {
  it("passes a clean entry", () => {
    expect(check(entry())).toEqual([]);
  });

  it("requires the slug to match the file name", () => {
    expect(check(entry(), "content/tools/other.json")[0]).toMatch(/must match the file name/);
  });

  it("rejects unknown jobs", () => {
    const e = entry();
    e.jobs = ["juggle"];
    expect(check(e)[0]).toMatch(/unknown job "juggle"/);
  });

  it("rejects banned hype words, whole words only", () => {
    const e = entry();
    e.summary = "A seamless way to get paid.";
    expect(check(e)[0]).toMatch(/banned word "seamless"/);
    e.summary = "Seamlessness is not a listed word.";
    expect(check(e)).toEqual([]);
  });

  it("rejects quotes over 15 words but allows short ones", () => {
    const e = entry();
    e.owners_say[0]!.point = 'Vendors call it "easy enough for my grandma".';
    expect(check(e)).toEqual([]);
    e.owners_say[0]!.point = `One owner wrote "${"word ".repeat(16).trim()}".`;
    expect(check(e)[0]).toMatch(/quote over 15 words/);
  });

  it("rejects usernames", () => {
    const e = entry();
    e.owners_say[0]!.point = "u/farmerjoe says the QR code fades in sun.";
    expect(check(e)[0]).toMatch(/username/);
  });

  it("rejects future dates", () => {
    const e = entry();
    e.pricing.checked_on = "2027-01-01";
    expect(check(e)[0]).toMatch(/in the future/);
  });

  it("only lets rutledgelogic.com links be labeled as Ryan's tools", () => {
    const e = entry();
    e.free_options[0]!.url = "https://evil.example.com";
    expect(check(e)[0]).toMatch(/must link to rutledgelogic.com/);
  });

  it("lists every problem in every file, naming file and field", () => {
    const root = mkdtempSync(path.join(tmpdir(), "dir-"));
    cpSync(FIXTURE, root, { recursive: true });
    writeFileSync(path.join(root, "tools", "broken.json"), "{oops");
    writeFileSync(path.join(root, "tools", "bad.json"), JSON.stringify({ name: "Bad" }));
    try {
      loadDirectory(root, TODAY);
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ContentError);
      const problems = (e as ContentError).problems;
      expect(problems).toContain("content/tools/broken.json: not valid JSON");
      expect(problems.some((p) => p.startsWith("content/tools/bad.json: slug"))).toBe(true);
    } finally {
      rmSync(root, { recursive: true });
    }
  });
});

describe("question pages (criterion 3)", () => {
  it("exist only where 5 or more entries share a job and audience", () => {
    const qs = questions(dir());
    expect(qs.map((q) => q.slug).sort()).toEqual([
      "take-payments-unattended--farm",
      "take-payments-unattended--market-vendor",
    ]);
    expect(qs[0]!.title).toMatch(/^What do .* use to take card payments at a self-serve stand\?$/);
  });

  it("disappear when entries drop below 5", () => {
    const d = dir();
    d.tools = d.tools.filter((t) => t.slug !== "alpha-pay");
    expect(questions(d)).toEqual([]);
  });

  it("list free plans first, then cheapest, and answer only from the data", () => {
    const q = questions(dir()).find((x) => x.audience === "market-vendor")!;
    expect(q.tools.map((t) => t.name)).toEqual([
      "Alpha Pay",
      "Charlie Pay",
      "Bravo Pay",
      "Delta Pay",
      "Echo Pay",
    ]);
    expect(answerFor(q)).toBe(
      "I've checked 5 tools farmers market vendors use to take card payments at a self-serve stand. " +
        "2 of them have no monthly fee (per-sale fees may still apply): Alpha Pay, Charlie Pay. " +
        "The lowest published monthly price is $5 (Bravo Pay). " +
        "I also make a free one, Market Day: Free tally for your booth.",
    );
  });
});

describe("Ryan's own tools", () => {
  const bravo = () => dir().tools.find((t) => t.slug === "bravo-pay")!;

  it("every real job names one", () => {
    for (const j of loadDirectory(path.join(process.cwd(), "content")).jobs) expect(j.own_tool.name).toBeTruthy();
  });

  it("show on every entry for the job, once", () => {
    expect(ownTools(bravo(), dir().jobs).map((t) => t.name)).toEqual(["Market Day"]);
    expect(ownTools(entry(), dir().jobs)).toEqual([]); // already listed by hand in the entry
  });

  it("stay hidden everywhere until they are live", () => {
    const d = dir();
    for (const j of d.jobs) j.own_tool.live = false;
    expect(ownTools(bravo(), d.jobs)).toEqual([]);
    expect(answerFor(questions(d)[0]!)).not.toMatch(/I also make/);
  });

  it("must link to rutledgelogic.com", () => {
    const jobs = dir().jobs;
    jobs[0]!.own_tool.url = "https://rutledgelogic.com.evil.example";
    expect(checkJobs(jobs)[0]).toMatch(/must link to rutledgelogic.com/);
  });
});

describe("freshness (criterion 4)", () => {
  it("flags prices checked over 120 days ago", () => {
    const foxtrot = dir().tools.find((t) => t.slug === "foxtrot-pay")!;
    expect(isStale(foxtrot, new Date("2026-12-20"))).toBe(true);
    expect(isStale(entry(), new Date("2026-12-20"))).toBe(false);
  });

  it("sorts by most recently checked", () => {
    expect(sortTools(dir().tools).at(-1)!.slug).toBe("foxtrot-pay");
  });
});

