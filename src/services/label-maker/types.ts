export const LABEL_MAKER_PATH = "/indiana-label-maker";

export type LabelCategory = "home-based" | "homestead";

export type StatementChoice = "statute" | "idoh-handbook";

export type LabelSizeId = "2x4" | "2x2" | "3x4" | "4x6" | "half";

export type CopiesMode = "fill" | "count";

export interface LabelDraft {
  category: LabelCategory | "";
  producerName: string;
  producerAddress: string;
  commonName: string;
  description: string;
  ingredients: string;
  netWeight: string;
  dateProcessed: string;
  contactAllergens: string;
  allergenList: string;
  statementChoice: StatementChoice;
  sizeId: LabelSizeId;
  unpackaged: boolean;
  copiesMode: CopiesMode;
  copiesCount: number;
  cutGuides: boolean;
}

export interface FieldError {
  field: keyof LabelDraft | "category";
  message: string;
}

export interface LabelLine {
  kind: "name" | "address" | "title" | "body" | "statement";
  text: string;
}

export interface BuiltLabel {
  category: LabelCategory;
  lines: LabelLine[];
  statement: string;
  statementPt: number;
  bodyPt: number;
}

export const EMPTY_DRAFT: LabelDraft = {
  category: "",
  producerName: "",
  producerAddress: "",
  commonName: "",
  description: "",
  ingredients: "",
  netWeight: "",
  dateProcessed: "",
  contactAllergens: "",
  allergenList: "",
  statementChoice: "statute",
  sizeId: "2x4",
  unpackaged: false,
  copiesMode: "fill",
  copiesCount: 1,
  cutGuides: true,
};
