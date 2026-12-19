import { z } from "zod";

// Server-only. GITHUB_TOKEN is a read-only token for public repos; it must never reach the browser.
const schema = z.object({
  GITHUB_TOKEN: z.string().min(1).optional(),
});

export type Env = z.infer<typeof schema>;

export function readEnv(source: Record<string, string | undefined> = process.env): Env {
  return schema.parse({ GITHUB_TOKEN: source.GITHUB_TOKEN || undefined });
}
