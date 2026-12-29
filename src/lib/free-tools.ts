/**
 * Free Products tool URLs. Change them here if the hosted apps move.
 * Honor Stand is listed in content/jobs.json as not live yet; the checker still
 * uses these URLs because Free Products supplied them for this release.
 */
export const HONOR_STAND = {
  id: "honor-stand",
  name: "Honor Stand",
  url: "https://honorstand.rutledgelogic.com",
  intent: "Selling from your own property or stand",
} as const;

export const MARKET_DAY = {
  id: "market-day",
  name: "Market Day",
  url: "https://marketday.rutledgelogic.com",
  intent: "Selling at farmers markets and events",
} as const;

export type FreeToolId = "HS" | "MD";

export const FREE_TOOLS = {
  HS: HONOR_STAND,
  MD: MARKET_DAY,
} as const;

export function toolsFor(ids: FreeToolId[]): (typeof HONOR_STAND | typeof MARKET_DAY)[] {
  const seen = new Set<string>();
  const out: (typeof HONOR_STAND | typeof MARKET_DAY)[] = [];
  for (const id of ids) {
    const tool = FREE_TOOLS[id];
    if (seen.has(tool.id)) continue;
    seen.add(tool.id);
    out.push(tool);
  }
  return out;
}
