import { describe, expect, it } from "vitest";
import { readEnv } from "@/lib/env";

describe("readEnv", () => {
  it("allows a missing token (unauthenticated, lower rate limit)", () => {
    expect(readEnv({})).toEqual({ GITHUB_TOKEN: undefined });
  });

  it("treats an empty token as missing", () => {
    expect(readEnv({ GITHUB_TOKEN: "" }).GITHUB_TOKEN).toBeUndefined();
  });

  it("passes a token through", () => {
    expect(readEnv({ GITHUB_TOKEN: "abc" }).GITHUB_TOKEN).toBe("abc");
  });
});
