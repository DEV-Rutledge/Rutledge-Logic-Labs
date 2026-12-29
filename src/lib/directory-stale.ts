import type { ToolEntry } from "@/lib/directory-schema";

/** Prices checked longer ago than this show an out-of-date note. */
export const STALE_DAYS = 120;

export function daysSince(date: string, today = new Date()): number {
  return Math.floor((today.getTime() - Date.parse(`${date}T00:00:00Z`)) / 86_400_000);
}

export function isStale(entry: ToolEntry, today = new Date()): boolean {
  return daysSince(entry.pricing.checked_on, today) > STALE_DAYS;
}
