import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";
import { CONSENT_DETAIL, CONSENT_WORDING_VERSION } from "@/lib/vendor";
import { leadInputSchema, rateLimit, resetRateLimit } from "@/services/leads";

describe("consent wording", () => {
  it("tells the visitor we save email, checker result, and optional county and vendor type", () => {
    expect(CONSENT_DETAIL).toContain("We'll save your email and your checker result");
    expect(CONSENT_DETAIL).toContain("county and vendor type if you entered them");
    expect(CONSENT_WORDING_VERSION).toBe("2026-12-30.1");
  });
});

describe("lead export and delete notes", () => {
  const notes = readFileSync(path.join(process.cwd(), "docs/vendor-leads.md"), "utf8");

  it("selects checker_outcome on export and deletes the whole row", () => {
    expect(notes).toMatch(/SELECT[\s\S]*checker_outcome[\s\S]*FROM vendor_leads/);
    expect(notes).toMatch(/DELETE FROM vendor_leads/);
    expect(notes).toContain("Delete removes the whole row, including `checker_outcome`");
  });
});

describe("lead validation", () => {
  it("rejects a submission without explicit consent", () => {
    const parsed = leadInputSchema.safeParse({
      email: "vendor@example.com",
      consent: false,
      consentWordingVersion: CONSENT_WORDING_VERSION,
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts email plus consent, with optional county and vendor type", () => {
    const parsed = leadInputSchema.safeParse({
      email: "vendor@example.com",
      consent: true,
      consentWordingVersion: CONSENT_WORDING_VERSION,
      county: "Marion",
      vendorType: "Home-based vendor",
      checkerOutcome: "HOME_BASED_VENDOR,TAX_EXEMPT",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects an unknown county", () => {
    const parsed = leadInputSchema.safeParse({
      email: "vendor@example.com",
      consent: true,
      consentWordingVersion: CONSENT_WORDING_VERSION,
      county: "NotACounty",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("rateLimit", () => {
  beforeEach(() => resetRateLimit());

  it("allows a small burst and then blocks", () => {
    for (let i = 0; i < 8; i++) expect(rateLimit("test-ip")).toBe(true);
    expect(rateLimit("test-ip")).toBe(false);
  });
});
