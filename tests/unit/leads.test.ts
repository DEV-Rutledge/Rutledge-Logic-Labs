import { describe, expect, it, beforeEach } from "vitest";
import { CONSENT_WORDING_VERSION } from "@/lib/vendor";
import { leadInputSchema, rateLimit, resetRateLimit } from "@/services/leads";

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
