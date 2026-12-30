import type { LabelSizeId } from "./types";

export interface LabelSize {
  id: LabelSizeId;
  label: string;
  widthIn: number;
  heightIn: number;
  perSheet: number;
  columns: number;
  rows: number;
}

/** US Letter layouts. Counts follow common sheet grids; the tool does not name a brand. */
export const LABEL_SIZES: Record<LabelSizeId, LabelSize> = {
  "2x4": {
    id: "2x4",
    label: '2" × 4"',
    widthIn: 4,
    heightIn: 2,
    perSheet: 10,
    columns: 2,
    rows: 5,
  },
  "2x2": {
    id: "2x2",
    label: '2" × 2"',
    widthIn: 2,
    heightIn: 2,
    perSheet: 20,
    columns: 4,
    rows: 5,
  },
  "3x4": {
    id: "3x4",
    label: '3" × 4"',
    widthIn: 4,
    heightIn: 3,
    perSheet: 6,
    columns: 2,
    rows: 3,
  },
  "4x6": {
    id: "4x6",
    label: 'One label per page, 4" × 6"',
    widthIn: 4,
    heightIn: 6,
    perSheet: 1,
    columns: 1,
    rows: 1,
  },
  half: {
    id: "half",
    label: "Single sign, half page",
    widthIn: 8,
    heightIn: 5.25,
    perSheet: 2,
    columns: 1,
    rows: 2,
  },
};

export const LABEL_SIZE_IDS = Object.keys(LABEL_SIZES) as LabelSizeId[];

export const PAGE_MARGIN_IN = 0.25;
export const SHEET_WIDTH_IN = 8.5;
export const SHEET_HEIGHT_IN = 11;
export const PRINTABLE_WIDTH_IN = SHEET_WIDTH_IN - PAGE_MARGIN_IN * 2;
export const PRINTABLE_HEIGHT_IN = SHEET_HEIGHT_IN - PAGE_MARGIN_IN * 2;

export function sizeById(id: LabelSizeId): LabelSize {
  return LABEL_SIZES[id];
}

export function fitMessage(size: LabelSize): string {
  return `This doesn't fit on a ${size.label} label at the required 10-point statement size. Try a larger label.`;
}
