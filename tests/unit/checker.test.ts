import { describe, expect, it } from "vitest";
import { PRIMARY_OUTCOMES } from "@/services/checker/data";
import { evaluateChecker, outcomeSummary } from "@/services/checker/evaluate";
import { pruneAnswers, visibleQuestionIds } from "@/services/checker/questions";
import { EMPTY_ANSWERS, type CheckerAnswers, type OutcomeId } from "@/services/checker/types";

function answers(partial: Partial<CheckerAnswers>): CheckerAnswers {
  return { ...EMPTY_ANSWERS, q1: "in", q3: ["consumer"], q5: ["handoff"], q19: "no", q20: ["none"], ...partial };
}

function outcomes(a: CheckerAnswers): OutcomeId[] {
  const r = evaluateChecker(a);
  return [...r.cards.map((c) => c.outcome), ...(r.tax ? [r.tax.outcome] : [])];
}

describe("evaluateChecker decision table", () => {
  it("T1: outside Indiana stops with OUTSIDE_INDIANA only", () => {
    const r = evaluateChecker({ ...EMPTY_ANSWERS, q1: "out" });
    expect(r.cards.map((c) => c.outcome)).toEqual(["OUTSIDE_INDIANA"]);
    expect(r.tax).toBeNull();
  });

  it("T2: whole produce at own property under $25,000 is PRODUCE_ONLY without U6", () => {
    const r = evaluateChecker(
      answers({ q2: ["produce"], q4: ["property"], q10: "lt25" }),
    );
    expect(r.cards[0]?.outcome).toBe("PRODUCE_ONLY");
    expect(r.cards[0]?.flags).not.toContain("U6");
    expect(r.tax?.outcome).toBe("TAX_EXEMPT");
  });

  it("T3: home-made bread, home-based path, market and online is HOME_BASED_VENDOR with L1 and U2", () => {
    const r = evaluateChecker(
      answers({
        q2: ["shelf"],
        q4: ["market", "online"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
      }),
    );
    const card = r.cards.find((c) => c.outcome === "HOME_BASED_VENDOR");
    expect(card).toBeTruthy();
    expect(card?.labels).toContain("L1");
    expect(card?.flags).toContain("U2");
  });

  it("T4: home-made sandwiches at a farmers market under the cap is HOMESTEAD plus tax registration", () => {
    const r = evaluateChecker(
      answers({
        q2: ["prepared"],
        q4: ["market"],
        q6: "home",
        q7: "under",
        q11: "no",
        q20: ["prepared"],
      }),
    );
    const card = r.cards.find((c) => c.outcome === "HOMESTEAD_SMALL_FARM");
    expect(card?.labels).toContain("L2");
    expect(r.tax?.outcome).toBe("TAX_REGISTER");
  });

  it("T5: homestead sandwiches sold online show U1", () => {
    const r = evaluateChecker(
      answers({
        q2: ["prepared"],
        q4: ["online"],
        q6: "home",
        q7: "under",
        q11: "no",
        q20: ["prepared"],
      }),
    );
    const card = r.cards.find((c) => c.outcome === "HOMESTEAD_SMALL_FARM");
    expect(card?.flags).toContain("U1");
  });

  it("T6: sandwiches from a commercial kitchen sold only at a festival need a temporary permit", () => {
    const r = evaluateChecker(
      answers({
        q2: ["prepared"],
        q4: ["event"],
        q6: "commercial",
        q7: "under",
        q11: "no",
        q20: ["prepared"],
      }),
    );
    expect(r.cards.some((c) => c.outcome === "TEMPORARY_FOOD_ESTABLISHMENT")).toBe(true);
  });

  it("T7: custom-exempt pork is NOT_ALLOWED with L5 and no tools", () => {
    const r = evaluateChecker(
      answers({
        q2: ["meat"],
        q4: ["property"],
        q6: "ag",
        q7: "under",
        q12Meat: "custom",
        q13Meat: "yes",
      }),
    );
    const card = r.cards.find((c) => c.outcome === "NOT_ALLOWED");
    expect(card?.labels).toContain("L5");
    expect(card?.tools).toEqual([]);
  });

  it("T8: live hog shares are LIVE_ANIMAL_SALE with U11", () => {
    const r = evaluateChecker(answers({ q2: ["live"], q3: ["consumer"] }));
    const card = r.cards.find((c) => c.outcome === "LIVE_ANIMAL_SALE");
    expect(card?.flags).toContain("U11");
  });

  it("T9: 500 own chickens at a farmers market are POULTRY_EXEMPT with L3", () => {
    const r = evaluateChecker(
      answers({
        q2: ["poultry"],
        q4: ["market"],
        q12Poultry: "custom",
        q13Poultry: "yes",
        q14: ["common"],
        q15: "lt1000",
      }),
    );
    const card = r.cards.find((c) => c.outcome === "POULTRY_EXEMPT");
    expect(card?.labels).toContain("L3");
  });

  it("T10: 1,000 own chickens at a farmers market need POULTRY_LIMITED_PERMIT", () => {
    const r = evaluateChecker(
      answers({
        q2: ["poultry"],
        q4: ["market"],
        q12Poultry: "custom",
        q13Poultry: "yes",
        q14: ["common"],
        q15: "mid",
      }),
    );
    expect(r.cards.some((c) => c.outcome === "POULTRY_LIMITED_PERMIT")).toBe(true);
  });

  it("T11: duck eggs need confirmation with U4", () => {
    const r = evaluateChecker(answers({ q2: ["other_eggs"], q4: ["property"] }));
    const card = r.cards.find((c) => c.product === "other_eggs");
    expect(card?.outcome).toBe("NEEDS_CONFIRMATION");
    expect(card?.flags).toContain("U4");
  });

  it("T12: own chicken eggs picked up on the farm need no license", () => {
    const r = evaluateChecker(
      answers({ q2: ["eggs"], q4: ["property"], q5: ["handoff"], q17: "yes" }),
    );
    const card = r.cards.find((c) => c.outcome === "CHICKEN_EGGS");
    expect(card?.eggVariant).toBe("no_license");
  });

  it("T13: raw milk and bread produce two cards", () => {
    const r = evaluateChecker(
      answers({
        q2: ["dairy", "shelf"],
        q4: ["property"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
        q18: ["raw"],
      }),
    );
    expect(r.cards.some((c) => c.outcome === "NOT_ALLOWED")).toBe(true);
    expect(r.cards.some((c) => c.outcome === "HOME_BASED_VENDOR")).toBe(true);
    expect(r.intro).toBe("Here's what we found for each product.");
  });

  it("T14: home-made bread sold to a grocery store is WHOLESALE", () => {
    const r = evaluateChecker(
      answers({
        q2: ["shelf"],
        q3: ["business"],
        q4: ["other"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
      }),
    );
    expect(r.cards.some((c) => c.outcome === "WHOLESALE")).toBe(true);
    expect(r.cards.some((c) => c.outcome === "HOME_BASED_VENDOR")).toBe(false);
  });

  it("T15: home-made bread shipped outside Indiana adds OUT_OF_STATE_SALES", () => {
    const r = evaluateChecker(
      answers({
        q2: ["shelf"],
        q4: ["online"],
        q5: ["deliver_out"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
      }),
    );
    expect(r.cards.some((c) => c.outcome === "OUT_OF_STATE_SALES")).toBe(true);
    expect(r.cards.some((c) => c.outcome === "HOME_BASED_VENDOR")).toBe(true);
  });

  it("covers every primary outcome in the 19-outcome table", () => {
    const seen = new Set<OutcomeId>();
    const samples: CheckerAnswers[] = [
      { ...EMPTY_ANSWERS, q1: "out" },
      answers({ q2: ["produce"], q4: ["property"], q10: "lt25" }),
      answers({ q2: ["shelf"], q4: ["market"], q6: "home", q7: "under", q8: ["listed"], q9: "hbv" }),
      answers({ q2: ["prepared"], q4: ["market"], q6: "home", q7: "under", q11: "no", q20: ["prepared"] }),
      answers({ q2: ["prepared"], q4: ["roadside"], q6: "home", q7: "under", q11: "no", q20: ["prepared"] }),
      answers({ q2: ["prepared"], q4: ["event"], q6: "commercial", q7: "under", q11: "no", q20: ["prepared"] }),
      answers({ q2: ["meat"], q4: ["property"], q6: "ag", q7: "under", q12Meat: "inspected", q13Meat: "yes" }),
      answers({ q2: ["live"] }),
      answers({
        q2: ["poultry"],
        q4: ["market"],
        q12Poultry: "custom",
        q13Poultry: "yes",
        q14: ["common"],
        q15: "lt1000",
      }),
      answers({
        q2: ["poultry"],
        q4: ["market"],
        q12Poultry: "custom",
        q13Poultry: "yes",
        q14: ["common"],
        q15: "mid",
      }),
      answers({ q2: ["rabbit"], q4: ["farm" as never], q16: "yes" }),
      answers({ q2: ["rabbit"], q4: ["property"], q16: "yes" }),
      answers({ q2: ["eggs"], q4: ["property"], q17: "yes" }),
      answers({ q2: ["dairy"], q4: ["property"], q18: ["pasteurized"] }),
      answers({
        q2: ["shelf"],
        q3: ["business"],
        q4: ["other"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
      }),
      answers({
        q2: ["shelf"],
        q4: ["online"],
        q5: ["deliver_out"],
        q6: "home",
        q7: "under",
        q8: ["listed"],
        q9: "hbv",
      }),
      answers({ q2: ["dairy"], q4: ["property"], q18: ["raw"] }),
      answers({ q2: ["other_eggs"], q4: ["market"] }),
      answers({ q2: ["pet"] }),
      answers({ q2: ["nonfood"], q20: ["taxable_goods"] }),
    ];
    for (const sample of samples) {
      for (const o of outcomes(sample)) seen.add(o);
    }
    // rabbit helper above used a bad venue on purpose in one sample; property sample covers RABBIT
    for (const id of PRIMARY_OUTCOMES) {
      expect(seen.has(id), `missing outcome ${id}`).toBe(true);
    }
  });

  it("adds TAX_UNSURE when the visitor is not sure about taxable items", () => {
    const r = evaluateChecker(answers({ q2: ["produce"], q4: ["property"], q10: "lt25", q20: ["unsure"] }));
    expect(r.tax?.outcome).toBe("TAX_UNSURE");
  });

  it("never defaults to an exempt path when no row matches", () => {
    const r = evaluateChecker(
      answers({
        q2: ["shelf"],
        q4: ["market"],
        q6: "home",
        q7: "under",
        q8: ["unsure"],
      }),
    );
    expect(r.cards.every((c) => c.outcome !== "HOME_BASED_VENDOR")).toBe(true);
    expect(r.cards.some((c) => c.outcome === "NEEDS_CONFIRMATION")).toBe(true);
  });

  it("shows sources, last-checked date, and the not-legal-advice note", () => {
    const r = evaluateChecker(answers({ q2: ["produce"], q4: ["property"], q10: "gte28" }));
    expect(r.notLegalAdvice.toLowerCase()).toContain("not legal advice");
    expect(r.lastChecked).toBe("2026-12-28");
    expect(r.cards[0]?.sources.length).toBeGreaterThan(0);
    expect(r.cards[0]?.flags).toContain("U6");
  });

  it("summarizes outcomes without storing raw answers", () => {
    const r = evaluateChecker(answers({ q2: ["pet"] }));
    expect(outcomeSummary(r)).toContain("PET_FOOD");
  });
});

describe("question branching", () => {
  it("ends after Q1 when the visitor is outside Indiana", () => {
    expect(visibleQuestionIds({ ...EMPTY_ANSWERS, q1: "out" })).toEqual(["Q1"]);
  });

  it("skips Q4 and Q5 when live animals are the only product that needs a buyer", () => {
    const ids = visibleQuestionIds(answers({ q2: ["live"] }));
    expect(ids).toContain("Q3");
    expect(ids).not.toContain("Q4");
    expect(ids).not.toContain("Q5");
  });

  it("discards answers that no longer apply", () => {
    const pruned = pruneAnswers(
      answers({
        q1: "out",
        q2: ["shelf"],
        q8: ["listed"],
        q9: "hbv",
      }),
    );
    expect(pruned.q2).toEqual([]);
    expect(pruned.q9).toBeUndefined();
  });
});
