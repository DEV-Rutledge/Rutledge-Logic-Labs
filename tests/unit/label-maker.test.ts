import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildLabel, statementFor } from "@/services/label-maker/build";
import { copiesToPrint, fitLabel, sheetsNeeded, wrapText } from "@/services/label-maker/fit";
import { LABEL_SIZES, fitMessage } from "@/services/label-maker/sizes";
import {
  HOME_BASED_IDOH_HANDBOOK_STATEMENT,
  HOME_BASED_STATUTE_STATEMENT,
  HOMESTEAD_STATEMENT,
  STATEMENT_MIN_PT,
} from "@/services/label-maker/statements";
import { EMPTY_DRAFT, type LabelDraft } from "@/services/label-maker/types";
import { looksLikePoBox, parseIngredients, validateDraft } from "@/services/label-maker/validate";

const guide = readFileSync(path.join(process.cwd(), "content/vendor/vendor-guide.md"), "utf8");

function homeBased(overrides: Partial<LabelDraft> = {}): LabelDraft {
  return {
    ...EMPTY_DRAFT,
    category: "home-based",
    producerName: "Ryan's Kitchen",
    producerAddress: "123 Main Street, Indianapolis, IN 46204",
    commonName: "Chocolate chip cookies",
    ingredients: "flour, butter, sugar, chocolate chips, eggs, vanilla",
    netWeight: "12 oz",
    dateProcessed: "2026-12-30",
    ...overrides,
  };
}

function homestead(overrides: Partial<LabelDraft> = {}): LabelDraft {
  return {
    ...EMPTY_DRAFT,
    category: "homestead",
    producerName: "Ryan's Farm",
    producerAddress: "45 County Road, Shelbyville, IN 46176",
    description: "Strawberry jam",
    ingredients: "strawberries, sugar, lemon juice",
    contactAllergens: "None known",
    ...overrides,
  };
}

describe("label maker statements", () => {
  it("matches the vendor guide wording exactly", () => {
    expect(guide).toContain(HOME_BASED_STATUTE_STATEMENT);
    expect(guide).toContain(HOME_BASED_IDOH_HANDBOOK_STATEMENT);
    expect(guide).toContain(HOMESTEAD_STATEMENT);
  });

  it("defaults home-based labels to the statute wording", () => {
    expect(statementFor(homeBased())).toBe(HOME_BASED_STATUTE_STATEMENT);
    expect(statementFor(homeBased({ statementChoice: "idoh-handbook" }))).toBe(
      HOME_BASED_IDOH_HANDBOOK_STATEMENT,
    );
    expect(statementFor(homestead())).toBe(HOMESTEAD_STATEMENT);
  });
});

describe("label maker validation", () => {
  it("requires a category first", () => {
    expect(validateDraft(EMPTY_DRAFT).map((e) => e.field)).toEqual(["category"]);
  });

  it("blocks home-based preview when required fields are missing", () => {
    const fields = validateDraft({ ...EMPTY_DRAFT, category: "home-based" }).map((e) => e.field);
    expect(fields).toEqual([
      "producerName",
      "producerAddress",
      "commonName",
      "ingredients",
      "netWeight",
      "dateProcessed",
    ]);
  });

  it("blocks homestead preview when required fields are missing", () => {
    const fields = validateDraft({ ...EMPTY_DRAFT, category: "homestead" }).map((e) => e.field);
    expect(fields).toEqual([
      "producerName",
      "producerAddress",
      "description",
      "ingredients",
      "contactAllergens",
    ]);
  });

  it("accepts complete drafts for both categories", () => {
    expect(validateDraft(homeBased())).toEqual([]);
    expect(validateDraft(homestead())).toEqual([]);
  });
});

describe("PO Box hint and ingredients", () => {
  it("flags PO Box addresses without treating a street address as one", () => {
    expect(looksLikePoBox("PO Box 12")).toBe(true);
    expect(looksLikePoBox("P.O. Box 99, Carmel, IN")).toBe(true);
    expect(looksLikePoBox("Post Office Box 4")).toBe(true);
    expect(looksLikePoBox("123 Main Street")).toBe(false);
  });

  it("keeps ingredient order from lines or commas", () => {
    expect(parseIngredients("flour, sugar, eggs")).toEqual(["flour", "sugar", "eggs"]);
    expect(parseIngredients("flour\nsugar\neggs")).toEqual(["flour", "sugar", "eggs"]);
  });
});

describe("label fit", () => {
  it("keeps the statement at 10 pt or larger and reports a miss on a tiny label", () => {
    const built = buildLabel(
      homeBased({
        ingredients: Array.from({ length: 40 }, (_, i) => `ingredient ${i + 1} with a long name`).join(", "),
        allergenList: "wheat, milk, eggs, soy, tree nuts",
        contactAllergens: "wheat, milk, eggs",
      }),
    );
    expect(built).not.toBeNull();
    const miss = fitLabel(built!, "2x2");
    expect(miss.statementPt).toBeGreaterThanOrEqual(STATEMENT_MIN_PT);
    expect(miss.fits).toBe(false);
    expect(fitMessage(LABEL_SIZES["2x2"])).toContain('2" × 2"');
    expect(fitMessage(LABEL_SIZES["2x2"])).toContain("10-point");
  });

  it("fits a short home-based label on a 3 × 4 label and a half-page sign", () => {
    const built = buildLabel(homeBased())!;
    expect(fitLabel(built, "3x4").fits).toBe(true);
    expect(fitLabel(built, "half").fits).toBe(true);
    expect(fitLabel(built, "3x4").statementPt).toBeGreaterThanOrEqual(10);
  });

  it("wraps long words instead of overflowing a line", () => {
    expect(wrapText("abcdefghij", 4)).toEqual(["abcd", "efgh", "ij"]);
  });

  it("counts sheets from copies", () => {
    expect(copiesToPrint("fill", 1, 10)).toBe(10);
    expect(copiesToPrint("count", 3, 10)).toBe(3);
    expect(sheetsNeeded(10, 10)).toBe(1);
    expect(sheetsNeeded(11, 10)).toBe(2);
  });
});

describe("built label content", () => {
  it("prints home-based fields in guide order and optional allergens when filled", () => {
    const built = buildLabel(homeBased({ allergenList: "wheat, milk", contactAllergens: "sesame" }))!;
    expect(built.lines.map((l) => l.kind)).toEqual([
      "name",
      "address",
      "title",
      "body",
      "body",
      "body",
      "body",
      "body",
      "statement",
    ]);
    expect(built.lines.some((l) => l.text === "Contains: wheat, milk")).toBe(true);
    expect(built.statement).toBe(HOME_BASED_STATUTE_STATEMENT);
  });
});
