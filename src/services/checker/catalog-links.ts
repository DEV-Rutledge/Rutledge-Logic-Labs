import type { ToolEntry } from "@/lib/directory-schema";
import type { ResultCard } from "./types";

/** Directory tools that match a result, from content/tools. Honor Stand and Market Day stay in free-tools.ts. */
export function catalogToolsFor(card: ResultCard, tools: ToolEntry[]): ResultCard["catalogTools"] {
  if (card.tools.length === 0) return [];
  const wantsStand = card.tools.includes("HS");
  const wantsMarket = card.tools.includes("MD");
  return tools
    .filter((t) => {
      if (wantsStand && t.jobs.includes("take-payments-unattended")) return true;
      if (wantsMarket && t.jobs.includes("track-sales")) return true;
      return false;
    })
    .slice(0, 4)
    .map((t) => ({
      name: t.name,
      href: `/tools/${t.slug}`,
      note: t.summary,
    }));
}

export function attachCatalogTools(cards: ResultCard[], tools: ToolEntry[]): ResultCard[] {
  return cards.map((card) => ({ ...card, catalogTools: catalogToolsFor(card, tools) }));
}
