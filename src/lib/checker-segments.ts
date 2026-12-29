import type { Audience } from "@/lib/directory-schema";
import type { OutcomeId } from "@/services/checker/types";

/**
 * Checker outcomes mapped to Tool Finder audience segments.
 * One place to change when a new outcome or audience is added.
 */
export const CHECKER_OUTCOME_SEGMENTS: Record<OutcomeId, readonly Audience[]> = {
  OUTSIDE_INDIANA: [],
  PRODUCE_ONLY: ["farm", "homestead", "market-vendor"],
  HOME_BASED_VENDOR: ["home-vendor"],
  HOMESTEAD_SMALL_FARM: ["homestead", "farm"],
  RETAIL_FOOD_ESTABLISHMENT: ["farm", "market-vendor", "caterer"],
  TEMPORARY_FOOD_ESTABLISHMENT: ["market-vendor", "caterer"],
  INSPECTED_MEAT: ["farm", "market-vendor"],
  LIVE_ANIMAL_SALE: ["farm"],
  POULTRY_EXEMPT: ["farm", "homestead"],
  POULTRY_LIMITED_PERMIT: ["farm", "homestead"],
  RABBIT: ["farm", "homestead"],
  CHICKEN_EGGS: ["farm", "homestead", "market-vendor"],
  DAIRY_PERMIT: ["farm"],
  WHOLESALE: ["farm"],
  OUT_OF_STATE_SALES: [],
  NOT_ALLOWED: [],
  NEEDS_CONFIRMATION: [],
  PET_FOOD: ["home-vendor", "farm"],
  NON_FOOD: ["home-vendor", "market-vendor"],
  TAX_REGISTER: [],
  TAX_EXEMPT: [],
  TAX_UNSURE: [],
};

/** Segments where Honor Stand (unattended stand payments) is a fit. */
export const HONOR_STAND_SEGMENTS: readonly Audience[] = [
  "farm",
  "homestead",
  "market-vendor",
  "home-vendor",
];

export function segmentsForOutcomes(outcomes: readonly OutcomeId[]): Audience[] {
  const seen = new Set<Audience>();
  const out: Audience[] = [];
  for (const outcome of outcomes) {
    for (const segment of CHECKER_OUTCOME_SEGMENTS[outcome] ?? []) {
      if (seen.has(segment)) continue;
      seen.add(segment);
      out.push(segment);
    }
  }
  return out;
}

export function honorStandFits(segments: readonly Audience[] | null): boolean {
  if (!segments || segments.length === 0) return true;
  return segments.some((s) => HONOR_STAND_SEGMENTS.includes(s));
}

export function toolMatchesSegments(
  audiences: readonly Audience[],
  segments: readonly Audience[] | null,
): boolean {
  if (!segments || segments.length === 0) return true;
  return audiences.some((a) => segments.includes(a));
}
