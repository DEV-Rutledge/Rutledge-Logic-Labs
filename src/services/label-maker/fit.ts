import { BODY_DEFAULT_PT, BODY_MIN_PT, STATEMENT_MIN_PT } from "./statements";
import { sizeById, type LabelSize } from "./sizes";
import type { BuiltLabel, LabelLine, LabelSizeId } from "./types";

/** Conservative average glyph width for Space Grotesk, as a fraction of font size. */
const CHAR_WIDTH_EM = 0.55;
const LINE_HEIGHT = 1.2;
const GAP_IN = 0.04;

export interface FitResult {
  fits: boolean;
  bodyPt: number;
  statementPt: number;
  usedHeightIn: number;
  availableHeightIn: number;
}

export function paddingIn(size: LabelSize): number {
  if (size.id === "2x2") return 0.06;
  if (size.id === "half" || size.id === "4x6") return 0.2;
  return 0.08;
}

export function wrapText(text: string, charsPerLine: number): string[] {
  const width = Math.max(1, charsPerLine);
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  const flushLong = (word: string) => {
    for (let i = 0; i < word.length; i += width) lines.push(word.slice(i, i + width));
  };

  for (const word of words) {
    if (word.length > width) {
      if (current) {
        lines.push(current);
        current = "";
      }
      flushLong(word);
      continue;
    }
    if (!current) {
      current = word;
      continue;
    }
    if (`${current} ${word}`.length <= width) current = `${current} ${word}`;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function charsPerLine(widthIn: number, fontPt: number): number {
  const charWidthIn = (fontPt * CHAR_WIDTH_EM) / 72;
  return Math.max(1, Math.floor(widthIn / charWidthIn));
}

function lineHeightIn(fontPt: number): number {
  return (fontPt * LINE_HEIGHT) / 72;
}

function blockHeightIn(line: LabelLine, widthIn: number, bodyPt: number, statementPt: number): number {
  const fontPt = line.kind === "statement" ? statementPt : bodyPt;
  const wrapped = wrapText(line.text, charsPerLine(widthIn, fontPt));
  return wrapped.length * lineHeightIn(fontPt) + GAP_IN;
}

export function measureLabel(label: BuiltLabel, size: LabelSize, bodyPt: number, statementPt: number): number {
  const pad = paddingIn(size);
  const widthIn = Math.max(0.2, size.widthIn - pad * 2);
  return label.lines.reduce((sum, line) => sum + blockHeightIn(line, widthIn, bodyPt, statementPt), 0);
}

export function fitLabel(label: BuiltLabel, sizeId: LabelSizeId): FitResult {
  const size = sizeById(sizeId);
  const pad = paddingIn(size);
  const availableHeightIn = Math.max(0.2, size.heightIn - pad * 2);
  const statementPt = Math.max(STATEMENT_MIN_PT, label.statementPt);

  for (const bodyPt of [BODY_DEFAULT_PT, BODY_MIN_PT]) {
    const usedHeightIn = measureLabel(label, size, bodyPt, statementPt);
    if (usedHeightIn <= availableHeightIn) {
      return { fits: true, bodyPt, statementPt, usedHeightIn, availableHeightIn };
    }
  }

  const usedHeightIn = measureLabel(label, size, BODY_MIN_PT, statementPt);
  return {
    fits: false,
    bodyPt: BODY_MIN_PT,
    statementPt,
    usedHeightIn,
    availableHeightIn,
  };
}

export function sheetsNeeded(copies: number, perSheet: number): number {
  if (copies <= 0) return 0;
  return Math.ceil(copies / perSheet);
}

export function copiesToPrint(mode: "fill" | "count", count: number, perSheet: number): number {
  if (mode === "fill") return perSheet;
  const n = Math.floor(count);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 200);
}
