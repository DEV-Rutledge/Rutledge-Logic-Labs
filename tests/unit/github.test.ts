import { describe, expect, it } from "vitest";
import { createGithubClient, GithubError } from "@/integrations/github";
import { repo } from "../fixtures/github";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("github client", () => {
  it("sends the token only as a bearer header, and only to api.github.com", async () => {
    const seen: { url: string; auth: string | null }[] = [];
    const fetchFn = (async (url: string, init?: RequestInit) => {
      seen.push({ url, auth: new Headers(init?.headers).get("authorization") });
      return url.startsWith("https://raw.") ? new Response("{}") : json([]);
    }) as typeof fetch;
    const c = createGithubClient({ token: "t0k", fetchFn });
    await c.listOrgRepos();
    await c.getManifestText(repo("a"));
    expect(seen[0]).toEqual({
      url: expect.stringContaining("api.github.com/users/DEV-Rutledge/repos"),
      auth: "Bearer t0k",
    });
    expect(seen[1].auth).toBeNull();
  });

  it("pages through the org repo list", async () => {
    const page = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ ...repo(`r${i}`), owner: { login: "DEV-Rutledge" } }));
    const calls: string[] = [];
    const fetchFn = (async (url: string) => {
      calls.push(url);
      return json(url.endsWith("&page=1") ? page(100) : page(3));
    }) as typeof fetch;
    const all = await createGithubClient({ fetchFn }).listOrgRepos();
    expect(all).toHaveLength(103);
    expect(calls).toHaveLength(2);
  });

  it("returns null for a missing manifest and throws on server errors", async () => {
    const mk = (status: number) =>
      createGithubClient({ fetchFn: (async () => new Response("x", { status })) as typeof fetch });
    expect(await mk(404).getManifestText(repo("a"))).toBeNull();
    await expect(mk(503).getManifestText(repo("a"))).rejects.toBeInstanceOf(GithubError);
  });

  it("treats a repo with no releases (404) as empty and other errors as failures", async () => {
    const mk = (status: number) =>
      createGithubClient({ fetchFn: (async () => json({}, status)) as typeof fetch });
    expect(await mk(404).listReleases(repo("a"))).toEqual([]);
    await expect(mk(403).listReleases(repo("a"))).rejects.toThrow("403");
  });

  it("wraps network failures", async () => {
    const c = createGithubClient({
      fetchFn: (async () => {
        throw new Error("offline");
      }) as typeof fetch,
    });
    await expect(c.listOrgRepos()).rejects.toThrow(/network error/);
  });
});
