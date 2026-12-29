import type { CheckerAnswers, Product } from "./types";

const HUMAN_FOOD: Product[] = [
  "produce",
  "shelf",
  "prepared",
  "meat",
  "poultry",
  "rabbit",
  "eggs",
  "other_eggs",
  "dairy",
  "unknown",
];

export function hasHumanFood(products: Product[]): boolean {
  return products.some((p) => HUMAN_FOOD.includes(p));
}

export function needsBuyers(products: Product[]): boolean {
  return hasHumanFood(products) || products.includes("live");
}

export function needsVenues(products: Product[]): boolean {
  const triggers = products.filter((p) => HUMAN_FOOD.includes(p) || p === "live");
  if (triggers.length === 1 && triggers[0] === "live") return false;
  return hasHumanFood(products);
}

export function needsMadeWhere(a: CheckerAnswers): boolean {
  if (a.q2.includes("shelf") || a.q2.includes("prepared") || a.q2.includes("meat")) return true;
  return a.q2.includes("poultry") && a.q12Poultry === "inspected";
}

export function visibleQuestionIds(a: CheckerAnswers): string[] {
  if (a.q1 === "out") return ["Q1"];
  const ids = ["Q1"];
  if (a.q1 !== "in") return ids;
  ids.push("Q2");
  if (a.q2.length === 0) return ids;

  const onlyPetOrNonfood = a.q2.every((p) => p === "pet" || p === "nonfood");
  if (!onlyPetOrNonfood) {
    if (needsBuyers(a.q2)) ids.push("Q3");
    if (needsVenues(a.q2) && a.q3.length > 0) {
      ids.push("Q4", "Q5");
    }
    if (a.q2.includes("poultry")) ids.push("Q12-poultry");
    if (needsMadeWhere(a)) ids.push("Q6", "Q7");
    if (a.q2.includes("shelf")) ids.push("Q8");
    if (a.q2.includes("shelf") && a.q8.includes("listed") && a.q6 === "home") ids.push("Q9");
    if (a.q2.includes("produce")) ids.push("Q10");
    if (a.q2.includes("prepared")) ids.push("Q11");
    if (a.q2.includes("meat")) ids.push("Q12-meat", "Q13-meat");
    if (a.q2.includes("poultry") && a.q12Poultry && a.q12Poultry !== "inspected") {
      ids.push("Q13-poultry", "Q14", "Q15");
    } else if (a.q2.includes("poultry") && a.q12Poultry === "inspected") {
      ids.push("Q13-poultry");
    }
    if (a.q2.includes("rabbit")) ids.push("Q16");
    if (a.q2.includes("eggs")) ids.push("Q17");
    if (a.q2.includes("dairy")) ids.push("Q18");
    if (hasHumanFood(a.q2)) ids.push("Q19");
  }
  ids.push("Q20");
  return ids;
}

/** Drop answers that no longer apply after an earlier change. */
export function pruneAnswers(a: CheckerAnswers): CheckerAnswers {
  const visible = new Set(visibleQuestionIds(a));
  const next: CheckerAnswers = { ...a, q2: [...a.q2], q3: [...a.q3], q4: [...a.q4], q5: [...a.q5], q8: [...a.q8], q14: [...a.q14], q18: [...a.q18], q20: [...a.q20] };
  if (!visible.has("Q2")) next.q2 = [];
  if (!visible.has("Q3")) next.q3 = [];
  if (!visible.has("Q4")) next.q4 = [];
  if (!visible.has("Q5")) next.q5 = [];
  if (!visible.has("Q6")) next.q6 = undefined;
  if (!visible.has("Q7")) next.q7 = undefined;
  if (!visible.has("Q8")) next.q8 = [];
  if (!visible.has("Q9")) next.q9 = undefined;
  if (!visible.has("Q10")) next.q10 = undefined;
  if (!visible.has("Q11")) next.q11 = undefined;
  if (!visible.has("Q12-meat")) next.q12Meat = undefined;
  if (!visible.has("Q12-poultry")) next.q12Poultry = undefined;
  if (!visible.has("Q13-meat")) next.q13Meat = undefined;
  if (!visible.has("Q13-poultry")) next.q13Poultry = undefined;
  if (!visible.has("Q14")) next.q14 = [];
  if (!visible.has("Q15")) next.q15 = undefined;
  if (!visible.has("Q16")) next.q16 = undefined;
  if (!visible.has("Q17")) next.q17 = undefined;
  if (!visible.has("Q18")) next.q18 = [];
  if (!visible.has("Q19")) next.q19 = undefined;
  if (!visible.has("Q20")) next.q20 = [];
  return next;
}

export function answersComplete(a: CheckerAnswers): boolean {
  const ids = visibleQuestionIds(a);
  const has = (id: string) => ids.includes(id);
  if (!a.q1) return false;
  if (a.q1 === "out") return true;
  if (a.q2.length === 0) return false;
  if (has("Q3") && a.q3.length === 0) return false;
  if (has("Q4") && a.q4.length === 0) return false;
  if (has("Q5") && a.q5.length === 0) return false;
  if (has("Q6") && !a.q6) return false;
  if (has("Q7") && !a.q7) return false;
  if (has("Q8") && a.q8.length === 0) return false;
  if (has("Q9") && !a.q9) return false;
  if (has("Q10") && !a.q10) return false;
  if (has("Q11") && !a.q11) return false;
  if (has("Q12-meat") && !a.q12Meat) return false;
  if (has("Q12-poultry") && !a.q12Poultry) return false;
  if (has("Q13-meat") && !a.q13Meat) return false;
  if (has("Q13-poultry") && !a.q13Poultry) return false;
  if (has("Q14") && a.q14.length === 0) return false;
  if (has("Q15") && !a.q15) return false;
  if (has("Q16") && !a.q16) return false;
  if (has("Q17") && !a.q17) return false;
  if (has("Q18") && a.q18.length === 0) return false;
  if (has("Q19") && !a.q19) return false;
  if (has("Q20") && a.q20.length === 0) return false;
  if (a.q20.includes("none") && a.q20.length > 1) return false;
  return true;
}
