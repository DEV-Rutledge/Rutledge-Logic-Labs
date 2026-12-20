import {
  GithubError,
  OWNER,
  TOPIC,
  screenshotUrl,
  type GithubClient,
  type GithubRelease,
  type GithubRepo,
} from "@/integrations/github";
import { manifestSchema, type ProductType } from "@/lib/manifest";

export interface Product {
  repo: string;
  repoUrl: string;
  name: string;
  type: ProductType;
  pitch: string;
  tags: string[];
  screenshotUrl: string | null;
  /** Release asset link, or null (source-only, or the asset isn't on the latest Release). */
  downloadUrl: string | null;
  /** Hosted copy of the tool (manifest app_url), or null. */
  appUrl: string | null;
  stars: number;
  totalDownloads: number;
  latestReleaseAt: string | null;
  pushedAt: string | null;
}

export interface Logger {
  warn(message: string): void;
}

/** Spec: only public, non-fork, non-archived repos owned by DEV-Rutledge with the topic. */
export function isListable(repo: GithubRepo): boolean {
  return (
    repo.owner.login === OWNER &&
    !repo.private &&
    !repo.fork &&
    !repo.archived &&
    repo.topics.includes(TOPIC)
  );
}

type ParsedManifest = ReturnType<typeof manifestSchema.parse>;

export function parseManifest(text: string | null): ParsedManifest | null {
  if (!text) return null;
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  const result = manifestSchema.safeParse(json);
  return result.success ? result.data : null;
}

const published = (r: GithubRelease) => !r.draft && !r.prerelease && r.published_at !== null;

export function summarizeReleases(
  repo: GithubRepo,
  releases: GithubRelease[],
  downloadName: string | null,
) {
  const live = releases.filter(published);
  const latest = [...live].sort((a, b) => b.published_at!.localeCompare(a.published_at!))[0];
  const totalDownloads = live.reduce(
    (sum, r) => sum + r.assets.reduce((s, a) => s + a.download_count, 0),
    0,
  );

  let downloadUrl: string | null = null;
  if (latest && downloadName) {
    const asset = latest.assets.find((a) => a.name === downloadName);
    const allowed = `https://github.com/${OWNER}/${repo.name}/releases/download/`;
    if (asset && asset.browser_download_url.startsWith(allowed))
      downloadUrl = asset.browser_download_url;
  }
  return { latestReleaseAt: latest?.published_at ?? null, totalDownloads, downloadUrl };
}

export function buildProduct(
  repo: GithubRepo,
  manifest: ParsedManifest,
  releases: GithubRelease[],
): Product {
  const { latestReleaseAt, totalDownloads, downloadUrl } = summarizeReleases(
    repo,
    releases,
    manifest.download,
  );
  return {
    repo: repo.name,
    repoUrl: `https://github.com/${OWNER}/${repo.name}`,
    name: manifest.name,
    type: manifest.type,
    pitch: manifest.pitch,
    tags: manifest.tags,
    screenshotUrl: manifest.screenshot ? screenshotUrl(repo, manifest.screenshot) : null,
    downloadUrl,
    appUrl: manifest.app_url,
    stars: repo.stargazers_count,
    totalDownloads,
    latestReleaseAt,
    pushedAt: repo.pushed_at,
  };
}

/** Grid order: newest Release first. No Release sorts after, by last push. Name breaks ties. */
export function sortGrid(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    if (a.latestReleaseAt && b.latestReleaseAt) {
      const d = b.latestReleaseAt.localeCompare(a.latestReleaseAt);
      if (d !== 0) return d;
    } else if (a.latestReleaseAt || b.latestReleaseAt) {
      return a.latestReleaseAt ? -1 : 1;
    } else {
      const d = (b.pushedAt ?? "").localeCompare(a.pushedAt ?? "");
      if (d !== 0) return d;
    }
    return a.name.localeCompare(b.name);
  });
}

/**
 * Top 3 all time: most total downloads, ties by stars, then name.
 * Shown only when at least four products are listed and three have downloads.
 */
export function topThree(products: Product[]): Product[] {
  if (products.length < 4) return [];
  const ranked = products
    .filter((p) => p.totalDownloads > 0)
    .sort(
      (a, b) =>
        b.totalDownloads - a.totalDownloads || b.stars - a.stars || a.name.localeCompare(b.name),
    );
  return ranked.length >= 3 ? ranked.slice(0, 3) : [];
}

/**
 * Builds the catalog. A repo with a missing or invalid manifest is skipped and logged.
 * Anything else that goes wrong (GitHub down, rate limit, network) throws, so the caller keeps
 * serving the last good catalog instead of showing a partial one.
 */
export async function loadCatalog(deps: {
  github: GithubClient;
  log?: Logger;
}): Promise<Product[]> {
  const { github, log = console } = deps;
  const repos = (await github.listOrgRepos()).filter(isListable);

  const built = await Promise.all(
    repos.map(async (repo): Promise<Product | null> => {
      const manifest = parseManifest(await github.getManifestText(repo));
      if (!manifest) {
        log.warn(`catalog: skipping ${repo.name}: rutledge.json is missing or invalid`);
        return null;
      }
      const releases = await github.listReleases(repo);
      return buildProduct(repo, manifest, releases);
    }),
  );
  return sortGrid(built.filter((p): p is Product => p !== null));
}

export { GithubError };
