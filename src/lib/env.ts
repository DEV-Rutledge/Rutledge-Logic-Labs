import { z } from "zod";

// Server-only. GITHUB_TOKEN is a read-only token for public repos; it must never reach the browser.
// DATABASE_URL is the Neon connection string. Missing means lead capture is off; the checker still works.
const schema = z.object({
  GITHUB_TOKEN: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
});

export type Env = z.infer<typeof schema>;

export function readEnv(source: Record<string, string | undefined> = process.env): Env {
  return schema.parse({
    GITHUB_TOKEN: source.GITHUB_TOKEN || undefined,
    DATABASE_URL: source.DATABASE_URL || undefined,
  });
}

export function leadsConfigured(source: Record<string, string | undefined> = process.env): boolean {
  return Boolean(readEnv(source).DATABASE_URL);
}
