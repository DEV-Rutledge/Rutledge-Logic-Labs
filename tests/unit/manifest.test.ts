import { describe, expect, it } from "vitest";
import { manifestSchema } from "@/lib/manifest";
import { manifestJson } from "../fixtures/github";

const parse = (over: Record<string, unknown> = {}) =>
  manifestSchema.safeParse(JSON.parse(manifestJson(over)));

describe("manifest schema", () => {
  it("accepts a valid manifest", () => {
    expect(parse().success).toBe(true);
  });

  it("makes screenshot, download and tags optional", () => {
    const r = manifestSchema.parse({ name: "A", type: "plugin", pitch: "p" });
    expect(r).toMatchObject({ screenshot: null, download: null, tags: [] });
  });

  it("accepts an https app_url on rutledgelogic.com and defaults it to null", () => {
    expect(manifestSchema.parse({ name: "A", type: "app", pitch: "p" }).app_url).toBeNull();
    for (const u of ["https://marketday.rutledgelogic.com", "https://rutledgelogic.com/tools/x"]) {
      expect(parse({ app_url: u }).success).toBe(true);
    }
  });

  it.each([
    "http://marketday.rutledgelogic.com",
    "https://evil.example",
    "https://rutledgelogic.com.evil.example",
    "https://evilrutledgelogic.com",
    "https://user:pw@marketday.rutledgelogic.com",
    "javascript:alert(1)",
    "not a url",
  ])("rejects app_url %s", (u) => {
    expect(parse({ app_url: u }).success).toBe(false);
  });

  it("ignores unknown fields", () => {
    expect(parse({ somethingNew: 1 }).success).toBe(true);
  });

  it.each([
    ["bad type", { type: "game" }],
    ["empty name", { name: "  " }],
    ["name over 60", { name: "x".repeat(61) }],
    ["pitch over 160", { pitch: "x".repeat(161) }],
    ["more than 5 tags", { tags: ["a", "b", "c", "d", "e", "f"] }],
    ["uppercase tag", { tags: ["Demo"] }],
    ["tag over 24", { tags: ["x".repeat(25)] }],
  ])("rejects %s", (_label, over) => {
    expect(parse(over).success).toBe(false);
  });

  it.each([
    "../secrets.png",
    "/etc/shot.png",
    "https://evil.example/x.png",
    "a\\b.png",
    "docs/shot.svg",
    "docs/shot",
  ])("rejects screenshot path %s", (p) => {
    expect(parse({ screenshot: p }).success).toBe(false);
  });

  it("keeps HTML in text fields as plain strings (rendered as text later)", () => {
    const r = parse({ pitch: "<script>alert(1)</script>" });
    expect(r.success && r.data.pitch).toBe("<script>alert(1)</script>");
  });
});
