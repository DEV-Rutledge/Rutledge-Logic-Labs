import { readFile } from "node:fs/promises";
import { createGithubClient, REVALIDATE_SECONDS } from "@/integrations/github";
import { readEnv } from "@/lib/env";
import { loadCatalog, sortGrid, type Logger, type Product } from "@/services/catalog";

type Loader = () => Promise<Product[]>;

/**
 * Keeps the last good catalog in memory for an hour. When a refresh fails (GitHub down, rate
 * limited), it serves the last good copy instead of an error. Only throws if there has never
 * been a good copy on this server instance.
 */
export function createCatalogSource(opts: {
  load: Loader;
  now?: () => number;
  log?: Logger;
  ttlMs?: number;
}) {
  const { load, now = Date.now, log = console, ttlMs = REVALIDATE_SECONDS * 1000 } = opts;
  let good: { at: number; products: Product[] } | null = null;
  let inflight: Promise<Product[]> | null = null;

  async function refresh(): Promise<Product[]> {
    try {
      const products = await load();
      good = { at: now(), products };
      return products;
    } catch (e) {
      if (good) {
        log.warn(`catalog: refresh failed, serving last good copy: ${(e as Error).message}`);
        return good.products;
      }
      throw e;
    }
  }

  return async function getCatalog(): Promise<Product[]> {
    if (good && now() - good.at < ttlMs) return good.products;
    inflight ??= refresh().finally(() => {
      inflight = null;
    });
    return inflight;
  };
}

/**
 * Test hook for e2e: CATALOG_FIXTURE=<path to a JSON array of products> replaces GitHub.
 * It is ignored on Vercel, so it can never affect the live site.
 */
async function loadFixture(path: string): Promise<Product[]> {
  return sortGrid(JSON.parse(await readFile(path, "utf8")) as Product[]);
}

const fixture =
  process.env.CATALOG_FIXTURE && !process.env.VERCEL ? process.env.CATALOG_FIXTURE : null;

export const getCatalog = createCatalogSource({
  load: fixture
    ? () => loadFixture(fixture)
    : () => loadCatalog({ github: createGithubClient({ token: readEnv().GITHUB_TOKEN }) }),
});
