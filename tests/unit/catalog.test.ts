import { describe, expect, it, vi } from "vitest";
import { GithubError } from "@/integrations/github";
import {
  buildProduct,
  isListable,
  loadCatalog,
  parseManifest,
  sortGrid,
  summarizeReleases,
  topThree,
  type Product,
} from "@/services/catalog";
import { fakeGithub, manifestJson, release, repo } from "../fixtures/github";

const silent = { warn: vi.fn() };

describe("isListable (criteria 1, 2)", () => {
  it("lists a public, tagged, DEV-Rutledge repo", () => {
    expect(isListable(repo("a"))).toBe(true);
  });
  it.each([
    ["no topic", { topics: [] }],
    ["wrong topic", { topics: ["rutledge-paid"] }],
    ["private", { private: true }],
    ["archived", { archived: true }],
    ["fork", { fork: true }],
    ["other owner", { owner: { login: "someone-else" } }],
  ])("skips a repo with %s", (_l, over) => {
    expect(isListable(repo("a", over))).toBe(false);
  });
});

describe("parseManifest (criterion 3)", () => {
  it("returns null for missing, empty, non-JSON and schema-invalid text", () => {
    expect(parseManifest(null)).toBeNull();
    expect(parseManifest("")).toBeNull();
    expect(parseManifest("{nope")).toBeNull();
    expect(parseManifest(manifestJson({ type: "game" }))).toBeNull();
  });
  it("parses a valid manifest", () => {
    expect(parseManifest(manifestJson())?.name).toBe("Sample Tool");
  });
});

describe("summarizeReleases (criterion 6)", () => {
  const r = repo("tool");
  it("links the named asset on the latest Release", () => {
    const s = summarizeReleases(
      r,
      [release("tool", { assets: [{ name: "sample.zip", count: 5 }] })],
      "sample.zip",
    );
    expect(s.downloadUrl).toBe(
      "https://github.com/DEV-Rutledge/tool/releases/download/v1/sample.zip",
    );
    expect(s.totalDownloads).toBe(5);
  });
  it("has no download when download is null or the asset is missing", () => {
    const rel = [release("tool", { assets: [{ name: "other.zip", count: 1 }] })];
    expect(summarizeReleases(r, rel, null).downloadUrl).toBeNull();
    expect(summarizeReleases(r, rel, "sample.zip").downloadUrl).toBeNull();
  });
  it("only matches the asset on the latest Release, not an older one", () => {
    const rel = [
      release("tool", {
        published_at: "2026-12-01T00:00:00Z",
        assets: [{ name: "sample.zip", count: 9 }],
      }),
      release("tool", {
        published_at: "2026-12-12T00:00:00Z",
        assets: [{ name: "new.zip", count: 1 }],
      }),
    ];
    const s = summarizeReleases(r, rel, "sample.zip");
    expect(s.downloadUrl).toBeNull();
    expect(s.totalDownloads).toBe(10); // all published releases count toward Top 3
    expect(s.latestReleaseAt).toBe("2026-12-12T00:00:00Z");
  });
  it("ignores drafts and prereleases", () => {
    const rel = [
      release("tool", { draft: true, assets: [{ name: "sample.zip", count: 50 }] }),
      release("tool", { prerelease: true, assets: [{ name: "sample.zip", count: 50 }] }),
    ];
    const s = summarizeReleases(r, rel, "sample.zip");
    expect(s).toEqual({ latestReleaseAt: null, totalDownloads: 0, downloadUrl: null });
  });
  it("refuses an asset URL that doesn't point at this repo's releases", () => {
    const rel = release("tool", { assets: [{ name: "sample.zip", count: 1 }] });
    rel.assets[0].browser_download_url = "https://evil.example/sample.zip";
    expect(summarizeReleases(r, [rel], "sample.zip").downloadUrl).toBeNull();
  });
});

const p = (name: string, over: Partial<Product> = {}): Product => ({
  repo: name,
  repoUrl: `https://github.com/DEV-Rutledge/${name}`,
  name,
  type: "app",
  pitch: "x",
  tags: [],
  screenshotUrl: null,
  downloadUrl: null,
  appUrl: null,
  stars: 0,
  totalDownloads: 0,
  latestReleaseAt: null,
  pushedAt: null,
  ...over,
});

describe("sortGrid (criterion 17)", () => {
  it("puts the newest Release first, then products without a Release by last push", () => {
    const sorted = sortGrid([
      p("no-release-old", { pushedAt: "2026-01-01T00:00:00Z" }),
      p("old", { latestReleaseAt: "2026-02-01T00:00:00Z" }),
      p("no-release-new", { pushedAt: "2026-06-01T00:00:00Z" }),
      p("new", { latestReleaseAt: "2026-03-01T00:00:00Z" }),
    ]);
    expect(sorted.map((x) => x.name)).toEqual(["new", "old", "no-release-new", "no-release-old"]);
  });
  it("breaks ties by name", () => {
    const t = "2026-03-01T00:00:00Z";
    expect(
      sortGrid([p("b", { latestReleaseAt: t }), p("a", { latestReleaseAt: t })]).map((x) => x.name),
    ).toEqual(["a", "b"]);
  });
});

describe("topThree (criterion 17)", () => {
  const four = (over: Record<string, Partial<Product>>) =>
    ["a", "b", "c", "d"].map((n) => p(n, over[n] ?? {}));

  it("is empty with fewer than four listed products", () => {
    expect(
      topThree([
        p("a", { totalDownloads: 9 }),
        p("b", { totalDownloads: 8 }),
        p("c", { totalDownloads: 7 }),
      ]),
    ).toEqual([]);
  });
  it("ranks by downloads, then stars, then name", () => {
    const top = topThree(
      four({
        a: { totalDownloads: 10, stars: 1 },
        b: { totalDownloads: 10, stars: 5 },
        c: { totalDownloads: 30 },
        d: { totalDownloads: 2 },
      }),
    );
    expect(top.map((x) => x.name)).toEqual(["c", "b", "a"]);
  });
  it("excludes products with zero downloads, and hides the row if fewer than three qualify", () => {
    expect(topThree(four({ a: { totalDownloads: 3 }, b: { totalDownloads: 2 } }))).toEqual([]);
  });
});

describe("loadCatalog", () => {
  const tool = (name: string) => ({
    repo: repo(name, { stargazers_count: 2 }),
    manifest: manifestJson({ name: `Tool ${name}`, download: "sample.zip" }),
    rel: [release(name, { assets: [{ name: "sample.zip", count: 4 }] })],
  });

  it("lists valid repos and leaves out the rest, without breaking the others (criteria 1 to 3)", async () => {
    const a = tool("a");
    const warn = vi.fn();
    const catalog = await loadCatalog({
      github: fakeGithub({
        repos: [
          a.repo,
          repo("no-manifest"),
          repo("bad-manifest"),
          repo("untagged", { topics: [] }),
          repo("forked", { fork: true }),
        ],
        manifests: { a: a.manifest, "bad-manifest": "{broken" },
        releases: { a: a.rel },
      }),
      log: { warn },
    });
    expect(catalog.map((x) => x.repo)).toEqual(["a"]);
    expect(catalog[0]).toMatchObject({ name: "Tool a", stars: 2, totalDownloads: 4 });
    expect(catalog[0].screenshotUrl).toBe(
      "https://raw.githubusercontent.com/DEV-Rutledge/a/main/docs/shot.png",
    );
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls.join(" ")).not.toMatch(/at .*\.ts/); // no stack traces
  });

  it("keeps HTML in manifest text as inert strings (criterion 5)", async () => {
    const a = repo("xss");
    const [x] = await loadCatalog({
      github: fakeGithub({
        repos: [a],
        manifests: { xss: manifestJson({ name: "<b>Hi</b>", pitch: "<script>alert(1)</script>" }) },
      }),
      log: silent,
    });
    expect(x.name).toBe("<b>Hi</b>");
    expect(x.pitch).toBe("<script>alert(1)</script>");
  });

  it("throws when GitHub fails, so the caller keeps the last good catalog (criterion 4)", async () => {
    const github = fakeGithub({
      repos: [],
      failOrgList: new GithubError("GitHub 403 on /orgs", 403),
    });
    await expect(loadCatalog({ github, log: silent })).rejects.toThrow("GitHub 403");
  });

  it("throws on a transient failure for one repo instead of dropping it", async () => {
    const a = tool("a");
    const github = fakeGithub({ repos: [a.repo], manifests: { a: a.manifest } });
    github.listReleases = async () => {
      throw new GithubError("GitHub 502", 502);
    };
    await expect(loadCatalog({ github, log: silent })).rejects.toThrow("502");
  });

  it("returns an empty catalog when nothing is listed (criterion 14)", async () => {
    expect(await loadCatalog({ github: fakeGithub({ repos: [] }), log: silent })).toEqual([]);
  });
});

describe("buildProduct", () => {
  it("has no screenshot or download when the manifest omits them", () => {
    const m = parseManifest(JSON.stringify({ name: "A", type: "widget", pitch: "p" }))!;
    expect(buildProduct(repo("a"), m, [])).toMatchObject({
      screenshotUrl: null,
      downloadUrl: null,
      appUrl: null,
      latestReleaseAt: null,
    });
  });
});
