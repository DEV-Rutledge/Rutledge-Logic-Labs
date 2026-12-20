import type { GithubClient, GithubRelease, GithubRepo } from "@/integrations/github";

export function repo(name: string, over: Partial<GithubRepo> = {}): GithubRepo {
  return {
    name,
    html_url: `https://github.com/DEV-Rutledge/${name}`,
    owner: { login: "DEV-Rutledge" },
    topics: ["rutledge-free"],
    fork: false,
    archived: false,
    private: false,
    stargazers_count: 0,
    default_branch: "main",
    pushed_at: "2026-12-01T00:00:00Z",
    ...over,
  };
}

export function release(
  repoName: string,
  over: Partial<Omit<GithubRelease, "assets">> & {
    assets?: { name: string; count: number }[];
  } = {},
): GithubRelease {
  const { assets = [], ...rest } = over;
  return {
    draft: false,
    prerelease: false,
    published_at: "2026-12-10T00:00:00Z",
    assets: assets.map((a) => ({
      name: a.name,
      browser_download_url: `https://github.com/DEV-Rutledge/${repoName}/releases/download/v1/${a.name}`,
      download_count: a.count,
    })),
    ...rest,
  };
}

export const manifestJson = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    name: "Sample Tool",
    type: "app",
    pitch: "Does one useful thing.",
    screenshot: "docs/shot.png",
    download: "sample.zip",
    tags: ["demo"],
    ...over,
  });

export function fakeGithub(data: {
  repos: GithubRepo[];
  manifests?: Record<string, string | null>;
  releases?: Record<string, GithubRelease[]>;
  failOrgList?: Error;
}): GithubClient {
  return {
    async listOrgRepos() {
      if (data.failOrgList) throw data.failOrgList;
      return data.repos;
    },
    async getManifestText(r) {
      return data.manifests?.[r.name] ?? null;
    },
    async listReleases(r) {
      return data.releases?.[r.name] ?? [];
    },
  };
}
