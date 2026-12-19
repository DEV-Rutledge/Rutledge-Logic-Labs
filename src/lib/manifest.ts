import { z } from "zod";

export const PRODUCT_TYPES = ["app", "workflow", "widget", "template", "plugin"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

// A path inside the product's own repo. No traversal, no absolute paths, no schemes.
const screenshotPath = z
  .string()
  .max(200)
  .refine((p) => /\.(png|jpe?g|webp)$/i.test(p), "must be .png, .jpg or .webp")
  .refine(
    (p) => !p.startsWith("/") && !p.includes("..") && !p.includes("\\") && !p.includes(":"),
    "must be a relative path inside the repo",
  );

const tag = z
  .string()
  .trim()
  .min(1)
  .max(24)
  .refine((t) => t === t.toLowerCase(), "must be lowercase");

/** rutledge.json v1. Unknown fields are ignored. */
export const manifestSchema = z.object({
  name: z.string().trim().min(1).max(60),
  type: z.enum(PRODUCT_TYPES),
  pitch: z.string().trim().min(1).max(160),
  screenshot: screenshotPath.nullish().transform((v) => v ?? null),
  download: z.string().min(1).max(200).nullish().transform((v) => v ?? null),
  tags: z.array(tag).max(5).default([]),
});

export type Manifest = z.infer<typeof manifestSchema>;
