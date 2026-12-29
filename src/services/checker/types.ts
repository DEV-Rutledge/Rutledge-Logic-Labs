import type { FreeToolId } from "@/lib/free-tools";

export type Location = "in" | "out";

export type Product =
  | "produce"
  | "shelf"
  | "prepared"
  | "meat"
  | "live"
  | "poultry"
  | "rabbit"
  | "eggs"
  | "other_eggs"
  | "dairy"
  | "pet"
  | "nonfood"
  | "unknown";

export type Buyer = "consumer" | "business";
export type Venue = "property" | "market" | "roadside" | "event" | "online" | "other";
export type Delivery = "handoff" | "deliver_in" | "deliver_out";
export type MadeWhere = "home" | "ag" | "commercial" | "other";
export type SalesCap = "under" | "equal" | "over" | "unsure";
export type ShelfKind = "listed" | "excluded" | "unsure";
export type ShelfPath = "hbv" | "homestead" | "unsure";
export type ProduceSales = "lt25" | "mid" | "gte28" | "unsure";
export type YesNoUnsure = "yes" | "no" | "unsure";
export type ProcessMethod = "inspected" | "custom" | "unsure";
export type BirdKind = "common" | "quail";
export type BirdCount = "lt1000" | "mid" | "gt20000" | "unsure";
export type DairyKind = "raw" | "pasteurized" | "aged" | "ice_cream";
export type GiftBasket = "no" | "own" | "mixed";
export type TaxItem = "none" | "candy" | "soft_drinks" | "prepared" | "taxable_goods" | "unsure";

export type OutcomeId =
  | "OUTSIDE_INDIANA"
  | "PRODUCE_ONLY"
  | "HOME_BASED_VENDOR"
  | "HOMESTEAD_SMALL_FARM"
  | "RETAIL_FOOD_ESTABLISHMENT"
  | "TEMPORARY_FOOD_ESTABLISHMENT"
  | "INSPECTED_MEAT"
  | "LIVE_ANIMAL_SALE"
  | "POULTRY_EXEMPT"
  | "POULTRY_LIMITED_PERMIT"
  | "RABBIT"
  | "CHICKEN_EGGS"
  | "DAIRY_PERMIT"
  | "WHOLESALE"
  | "OUT_OF_STATE_SALES"
  | "NOT_ALLOWED"
  | "NEEDS_CONFIRMATION"
  | "PET_FOOD"
  | "NON_FOOD"
  | "TAX_REGISTER"
  | "TAX_EXEMPT"
  | "TAX_UNSURE";

export type FlagId =
  | "U1"
  | "U2"
  | "U3"
  | "U4"
  | "U5"
  | "U6"
  | "U7"
  | "U8"
  | "U9"
  | "U10"
  | "U11"
  | "U13"
  | "U14"
  | "U15"
  | "U16"
  | "U17"
  | "U18"
  | "U19"
  | "U20"
  | "U21"
  | "U22"
  | "U23"
  | "U24"
  | "U25";

export type LabelId = "L1" | "L2" | "L3" | "L4" | "L5" | "L6";

export type EggVariant = "no_license" | "market_permit" | "retail_permit";
export type NotAllowedKind = "custom_meat" | "raw_milk" | "ice_cream";

export interface SourceLink {
  label: string;
  href: string;
}

export interface GuideLink {
  label: string;
  anchor: string;
}

export interface CheckerAnswers {
  q1?: Location;
  q2: Product[];
  q3: Buyer[];
  q4: Venue[];
  q5: Delivery[];
  q6?: MadeWhere;
  q7?: SalesCap;
  q8: ShelfKind[];
  q9?: ShelfPath;
  q10?: ProduceSales;
  q11?: YesNoUnsure;
  q12Meat?: ProcessMethod;
  q12Poultry?: ProcessMethod;
  q13Meat?: YesNoUnsure;
  q13Poultry?: YesNoUnsure;
  q14: BirdKind[];
  q15?: BirdCount;
  q16?: YesNoUnsure;
  q17?: "yes" | "no";
  q18: DairyKind[];
  q19?: GiftBasket;
  q20: TaxItem[];
}

export interface ResultCard {
  id: string;
  outcome: OutcomeId;
  product: Product | "tax" | "location";
  productLabel: string;
  heading: string;
  body: string;
  venues: Venue[];
  buyers: Buyer[];
  requirements: string[];
  labels: LabelId[];
  flags: FlagId[];
  sources: SourceLink[];
  lastChecked: string;
  guide: GuideLink[];
  tools: FreeToolId[];
  catalogTools: { name: string; href: string; note: string }[];
  eggVariant?: EggVariant;
  notAllowedKind?: NotAllowedKind;
  notices: string[];
  rule: string;
}

export interface CheckerReport {
  outsideIndiana: boolean;
  intro: string | null;
  cards: ResultCard[];
  tax: ResultCard | null;
  lastChecked: string;
  notLegalAdvice: string;
}

export const EMPTY_ANSWERS: CheckerAnswers = {
  q2: [],
  q3: [],
  q4: [],
  q5: [],
  q8: [],
  q14: [],
  q18: [],
  q20: [],
};
