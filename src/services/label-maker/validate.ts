import type { FieldError, LabelCategory, LabelDraft } from "./types";

const PO_BOX = /\b(?:p\.?\s*o\.?\s*box|post\s+office\s+box)\b/i;

export function looksLikePoBox(address: string): boolean {
  return PO_BOX.test(address.trim());
}

export function parseIngredients(raw: string): string[] {
  const text = raw.trim();
  if (!text) return [];
  const parts = text.includes("\n") ? text.split(/\n+/) : text.split(",");
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function formatProcessedDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return iso.trim();
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(date.getTime())) return iso.trim();
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function required(value: string, field: FieldError["field"], message: string, errors: FieldError[]) {
  if (!value.trim()) errors.push({ field, message });
}

export function validateDraft(draft: LabelDraft): FieldError[] {
  const errors: FieldError[] = [];
  if (draft.category !== "home-based" && draft.category !== "homestead") {
    errors.push({ field: "category", message: "Choose home-based vendor or homestead vendor / small farm." });
    return errors;
  }

  required(draft.producerName, "producerName", "Enter the producer name.", errors);
  required(draft.producerAddress, "producerAddress", "Enter the producer address.", errors);

  if (draft.category === "home-based") {
    required(draft.commonName, "commonName", "Enter the common or usual name of the food.", errors);
    required(draft.ingredients, "ingredients", "Enter the ingredients in descending order by weight.", errors);
    required(draft.netWeight, "netWeight", "Enter the net weight or volume.", errors);
    required(draft.dateProcessed, "dateProcessed", "Enter the date processed.", errors);
  } else {
    required(draft.description, "description", "Enter a description of the product.", errors);
    required(draft.ingredients, "ingredients", "Enter the ingredients in descending order by weight.", errors);
    required(
      draft.contactAllergens,
      "contactAllergens",
      'Enter allergens that might have come in contact with the food, or "None known" if that is true.',
      errors,
    );
  }

  return errors;
}

export function fieldId(field: FieldError["field"]): string {
  return `label-${field}`;
}

export function isCategory(value: string): value is LabelCategory {
  return value === "home-based" || value === "homestead";
}
