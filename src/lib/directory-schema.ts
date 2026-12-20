import { z } from "zod";

export const AUDIENCES = [
  "restaurant",
  "market-vendor",
  "home-vendor",
  "homestead",
  "caterer",
  "farm",
  "ag-business",
] as const;
export type Audience = (typeof AUDIENCES)[number];

/** Chip label and the plural used in question titles. */
export const AUDIENCE_LABELS: Record<Audience, { chip: string; plural: string }> = {
  restaurant: { chip: "Restaurants", plural: "restaurants" },
  "market-vendor": { chip: "Market vendors", plural: "farmers market vendors" },
  "home-vendor": { chip: "Home vendors", plural: "home and cottage food vendors" },
  homestead: { chip: "Homesteads", plural: "homesteaders" },
  caterer: { chip: "Caterers", plural: "caterers" },
  farm: { chip: "Farms", plural: "farms" },
  "ag-business": { chip: "Ag businesses", plural: "ag businesses" },
};

export const CATEGORIES = [
  "payments-pos",
  "online-ordering",
  "scheduling-staff",
  "inventory",
  "bookkeeping-taxes",
  "labels-compliance",
  "market-booth",
  "farm-records",
  "email-marketing",
  "websites-store",
  "catering-events",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  "payments-pos": "Payments & POS",
  "online-ordering": "Online ordering",
  "scheduling-staff": "Scheduling & staff",
  inventory: "Inventory",
  "bookkeeping-taxes": "Bookkeeping & taxes",
  "labels-compliance": "Labels & compliance",
  "market-booth": "Market & booth management",
  "farm-records": "Farm & crop records",
  "email-marketing": "Email & marketing",
  "websites-store": "Websites & online store",
  "catering-events": "Catering & events",
};

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, numbers and hyphens").max(60);

const httpsUrl = z
  .string()
  .max(500)
  .refine((u) => {
    try {
      const url = new URL(u);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "must be an https URL");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must be YYYY-MM-DD")
  .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)), "must be a real date");

const text = (max: number) => z.string().trim().min(1).max(max);

export const toolEntrySchema = z.strictObject({
  name: text(60),
  slug,
  website: httpsUrl,
  category: z.enum(CATEGORIES),
  audiences: z.array(z.enum(AUDIENCES)).min(1).max(AUDIENCES.length),
  jobs: z.array(slug).min(1).max(5),
  summary: text(240),
  pricing: z.strictObject({
    summary: text(160),
    from_usd_month: z.number().min(0).max(10_000).nullable(),
    free_plan: z.boolean(),
    source_url: httpsUrl,
    checked_on: isoDate,
  }),
  owners_say: z
    .array(
      z.strictObject({
        point: text(200),
        tone: z.enum(["likes", "dislikes", "mixed"]),
        source_url: httpsUrl,
        source_kind: z.enum(["reddit", "hacker-news", "forum", "review-site", "news", "vendor", "other"]),
        date: isoDate,
      }),
    )
    .max(6),
  free_options: z
    .array(
      z.strictObject({
        name: text(60),
        url: httpsUrl,
        kind: z.enum(["rutledge", "open-source", "free-plan"]),
        note: text(160),
      }),
    )
    .max(4),
  updated_on: isoDate,
});
export type ToolEntry = z.infer<typeof toolEntrySchema>;

/** Ryan's own free tool for a job. Every job has one: Tool Finder only covers questions his tools answer. */
export const ownToolSchema = z.strictObject({
  name: text(60),
  url: httpsUrl,
  /** What it does for this job, and what it doesn't. */
  note: text(160),
  /** False until the app is open to the public. The site shows nothing about it until then. */
  live: z.boolean(),
});
export type OwnTool = z.infer<typeof ownToolSchema>;

export const jobSchema = z.strictObject({
  id: slug,
  /** Completes "What do <audience> use to ___?" */
  phrase: text(80),
  /** Short human-written intro shown on question pages. */
  intro: text(400),
  own_tool: ownToolSchema,
});
export const jobsFileSchema = z.array(jobSchema).max(200);
export type Job = z.infer<typeof jobSchema>;

export const bannedWordsSchema = z.array(z.string().trim().min(2).max(40)).max(500);
