import { describe, expect, it } from "vitest";
import {
  CHECKER_OUTCOME_SEGMENTS,
  honorStandFits,
  segmentsForOutcomes,
  toolMatchesSegments,
} from "@/lib/checker-segments";
import { PRIMARY_OUTCOMES } from "@/services/checker/data";
import type { OutcomeId } from "@/services/checker/types";

const TAX: OutcomeId[] = ["TAX_REGISTER", "TAX_EXEMPT", "TAX_UNSURE"];

describe("checker outcome segments", () => {
  it("maps every primary and tax outcome in one config", () => {
    for (const outcome of [...PRIMARY_OUTCOMES, ...TAX]) {
      expect(CHECKER_OUTCOME_SEGMENTS[outcome], outcome).toBeDefined();
    }
  });

  it("maps home-based vendor to home vendors", () => {
    expect(segmentsForOutcomes(["HOME_BASED_VENDOR", "TAX_EXEMPT"])).toEqual(["home-vendor"]);
  });

  it("unions segments from several product outcomes", () => {
    expect(segmentsForOutcomes(["HOME_BASED_VENDOR", "PRODUCE_ONLY"])).toEqual([
      "home-vendor",
      "farm",
      "homestead",
      "market-vendor",
    ]);
  });

  it("leaves outside-Indiana and confirmation outcomes unfiltered", () => {
    expect(segmentsForOutcomes(["OUTSIDE_INDIANA"])).toEqual([]);
    expect(segmentsForOutcomes(["NEEDS_CONFIRMATION"])).toEqual([]);
  });

  it("features Honor Stand for stand-selling segments", () => {
    expect(honorStandFits(null)).toBe(true);
    expect(honorStandFits(["home-vendor"])).toBe(true);
    expect(honorStandFits(["caterer"])).toBe(false);
  });

  it("matches tools to any mapped segment", () => {
    expect(toolMatchesSegments(["restaurant"], ["home-vendor"])).toBe(false);
    expect(toolMatchesSegments(["farm", "market-vendor"], ["homestead", "farm"])).toBe(true);
    expect(toolMatchesSegments(["restaurant"], [])).toBe(true);
  });
});
