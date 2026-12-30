import {
  BODY_DEFAULT_PT,
  HOME_BASED_IDOH_HANDBOOK_STATEMENT,
  HOME_BASED_STATUTE_STATEMENT,
  HOMESTEAD_STATEMENT,
  STATEMENT_MIN_PT,
} from "./statements";
import type { BuiltLabel, LabelDraft, LabelLine } from "./types";
import { formatProcessedDate, parseIngredients } from "./validate";

function push(lines: LabelLine[], kind: LabelLine["kind"], text: string) {
  const trimmed = text.trim();
  if (trimmed) lines.push({ kind, text: trimmed });
}

export function statementFor(draft: LabelDraft): string {
  if (draft.category === "homestead") return HOMESTEAD_STATEMENT;
  if (draft.statementChoice === "idoh-handbook") return HOME_BASED_IDOH_HANDBOOK_STATEMENT;
  return HOME_BASED_STATUTE_STATEMENT;
}

export function buildLabel(draft: LabelDraft): BuiltLabel | null {
  if (draft.category !== "home-based" && draft.category !== "homestead") return null;

  const lines: LabelLine[] = [];
  const ingredients = parseIngredients(draft.ingredients);
  const ingredientText = ingredients.length > 0 ? `Ingredients: ${ingredients.join(", ")}` : "";

  if (draft.category === "home-based") {
    push(lines, "name", draft.producerName);
    push(lines, "address", draft.producerAddress);
    push(lines, "title", draft.commonName);
    push(lines, "body", ingredientText);
    push(lines, "body", draft.netWeight.trim() ? `Net wt./vol.: ${draft.netWeight.trim()}` : "");
    push(
      lines,
      "body",
      draft.dateProcessed.trim() ? `Date processed: ${formatProcessedDate(draft.dateProcessed)}` : "",
    );
    push(
      lines,
      "body",
      draft.contactAllergens.trim()
        ? `Allergens that might have come in contact with the food: ${draft.contactAllergens.trim()}`
        : "",
    );
    push(lines, "body", draft.allergenList.trim() ? `Contains: ${draft.allergenList.trim()}` : "");
  } else {
    push(lines, "name", draft.producerName);
    push(lines, "address", draft.producerAddress);
    push(lines, "title", draft.description);
    push(lines, "body", ingredientText);
    push(lines, "body", draft.netWeight.trim() ? `Net wt./vol.: ${draft.netWeight.trim()}` : "");
    push(
      lines,
      "body",
      draft.dateProcessed.trim() ? `Date processed: ${formatProcessedDate(draft.dateProcessed)}` : "",
    );
    push(
      lines,
      "body",
      draft.contactAllergens.trim()
        ? `Allergens that might have come in contact with the food: ${draft.contactAllergens.trim()}`
        : "",
    );
    push(lines, "body", draft.allergenList.trim() ? `Contains: ${draft.allergenList.trim()}` : "");
  }

  const statement = statementFor(draft);
  push(lines, "statement", statement);

  return {
    category: draft.category,
    lines,
    statement,
    statementPt: STATEMENT_MIN_PT,
    bodyPt: BODY_DEFAULT_PT,
  };
}
