// The only file that talks to GitHub. Read-only, server-side only.
import { z } from "zod";

export const OWNER = "DEV-Rutledge";
export const TOPIC = "rutledge-free";
export const REVALIDATE_SECONDS = 3600;

const repoSchema = z.object({
  name: z.string(),
  html_url: z.string(),
  owner: z.object({ login: z.string() }),
  topics: z.array(z.string()).default([]),
  fork: z.boolean(),
  archived: z.boolean(),
  private: z.boolean().default(false),
  stargazers_count: z.number().int().nonnegative(),
  default_branch: z.string(),
  pushed_at: z.string().nullable(),
});
export type GithubRepo = z.infer<typeof repoSchema>;

const releaseSchema = z.object({
  draft: z.boolean(),
  prerelease: z.boolean(),
  published_at: z.string().nullable(),
  assets: z.array(
    z.object({
      name: z.string(),
      browser_download_url: z.string(),
      download_count: z.number().int().nonnegative(),
    }),
  ),
});
export type GithubRelease = z.infer<typeof releaseSchema>;

export class GithubError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = "GithubError";
  }
}

export interface GithubClient {
  listOrgRepos(): Promise<GithubRepo[]>;
  /** Raw manifest text, or null if the repo has no rutledge.json. */
  getManifestText(repo: GithubRepo): Promise<string | null>;
  listReleases(repo: GithubRepo): Promise<GithubRelease[]>;
}

type FetchFn = typeof fetch;

export function createGithubClient(opts: { token?: string; fetchFn?: FetchFn } = {}): GithubClient {
  const doFetch = opts.fetchFn ?? fetch;
  const cache = { next: { revalidate: REVALIDATE_SECONDS } } as RequestInit;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "rutledge-logic-labs",
  };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  async function api(path: string): Promise<unknown> {
    let res: Response;
    try {
      res = await doFetch(`https://api.github.com${path}`, { headers, ...cache });
    } catch (e) {
      throw new GithubError(`network error on ${path}: ${(e as Error).message}`, null);
    }
    if (!res.ok) throw new GithubError(`GitHub ${res.status} on ${path}`, res.status);
    return res.json();
  }

  return {
    async listOrgRepos() {
      const all: GithubRepo[] = [];
      for (let page = 1; page <= 10; page++) {
        const json = await api(`/users/${OWNER}/repos?type=owner&per_page=100&page=${page}`);
        const batch = z.array(repoSchema).parse(json);
        all.push(...batch);
        if (batch.length < 100) break;
      }
      return all;
    },

    async getManifestText(repo) {
      const url = `https://raw.githubusercontent.com/${OWNER}/${repo.name}/${repo.default_branch}/rutledge.json`;
      let res: Response;
      try {
        res = await doFetch(url, { headers: { "User-Agent": headers["User-Agent"] }, ...cache });
      } catch (e) {
        throw new GithubError(
          `network error on manifest of ${repo.name}: ${(e as Error).message}`,
          null,
        );
      }
      if (res.status === 404) return null;
      if (!res.ok)
        throw new GithubError(`GitHub ${res.status} on manifest of ${repo.name}`, res.status);
      const text = await res.text();
      return text.length > 20_000 ? "" : text; // oversize reads as invalid, not as an outage
    },

    async listReleases(repo) {
      try {
        const json = await api(`/repos/${OWNER}/${repo.name}/releases?per_page=100`);
        return z.array(releaseSchema).parse(json);
      } catch (e) {
        if (e instanceof GithubError && e.status === 404) return [];
        throw e;
      }
    },
  };
}

export function screenshotUrl(repo: GithubRepo, path: string): string {
  return `https://raw.githubusercontent.com/${OWNER}/${repo.name}/${repo.default_branch}/${path}`;
}
