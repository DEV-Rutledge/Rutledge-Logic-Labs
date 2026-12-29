import type { FreeToolId } from "@/lib/free-tools";
import { CHECKER_NOT_LEGAL_ADVICE, LAST_CHECKED } from "@/lib/vendor";
import {
  EGG_BODIES,
  GUIDE,
  HBV_REQ,
  HOMESTEAD_REQ,
  NOT_ALLOWED_BODIES,
  OUTCOME_COPY,
  PRODUCT_LABELS,
  RETAIL_REQ,
  SOURCES,
  TEMP_REQ,
} from "./data";
import type {
  Buyer,
  CheckerAnswers,
  CheckerReport,
  EggVariant,
  FlagId,
  GuideLink,
  NotAllowedKind,
  OutcomeId,
  Product,
  ResultCard,
  SourceLink,
  Venue,
} from "./types";

const SEVERITY: Record<OutcomeId, number> = {
  NOT_ALLOWED: 0,
  OUT_OF_STATE_SALES: 1,
  WHOLESALE: 2,
  NEEDS_CONFIRMATION: 3,
  RETAIL_FOOD_ESTABLISHMENT: 4,
  TEMPORARY_FOOD_ESTABLISHMENT: 4,
  POULTRY_LIMITED_PERMIT: 4,
  DAIRY_PERMIT: 4,
  CHICKEN_EGGS: 5,
  PRODUCE_ONLY: 6,
  HOME_BASED_VENDOR: 6,
  HOMESTEAD_SMALL_FARM: 6,
  INSPECTED_MEAT: 6,
  LIVE_ANIMAL_SALE: 6,
  POULTRY_EXEMPT: 6,
  RABBIT: 6,
  PET_FOOD: 7,
  NON_FOOD: 7,
  OUTSIDE_INDIANA: 0,
  TAX_REGISTER: 8,
  TAX_EXEMPT: 8,
  TAX_UNSURE: 8,
};

const HOMESTEAD_VENUES: Venue[] = ["property", "market", "online"];
const FALLBACK_VENUES: Venue[] = ["roadside", "event", "other"];

function hsOk(a: CheckerAnswers): boolean {
  return (a.q6 === "home" || a.q6 === "ag") && (a.q7 === "under" || a.q7 === "equal");
}

function venuesOf(a: CheckerAnswers): Venue[] {
  return a.q4.length ? a.q4 : ["property"];
}

function consumer(a: CheckerAnswers): boolean {
  return a.q3.includes("consumer");
}

function business(a: CheckerAnswers): boolean {
  return a.q3.includes("business");
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

let cardSeq = 0;

function card(partial: Omit<ResultCard, "id" | "lastChecked" | "catalogTools" | "notices"> & { notices?: string[] }): ResultCard {
  cardSeq += 1;
  const copy = OUTCOME_COPY[partial.outcome];
  return {
    ...partial,
    id: `${partial.rule}-${partial.product}-${cardSeq}`,
    heading: partial.heading || copy.heading,
    body: partial.body || copy.body,
    lastChecked: LAST_CHECKED,
    catalogTools: [],
    notices: partial.notices ?? [],
  };
}

function toolsForVenues(venues: Venue[], allowed: boolean): FreeToolId[] {
  if (!allowed) return [];
  const ids: FreeToolId[] = [];
  if (venues.some((v) => v === "property" || v === "roadside" || v === "online" || v === "other")) ids.push("HS");
  if (venues.some((v) => v === "market" || v === "event")) ids.push("MD");
  if (ids.length === 0) ids.push("HS", "MD");
  return ids;
}

function fallbackOutcome(venue: Venue): OutcomeId {
  return venue === "event" ? "TEMPORARY_FOOD_ESTABLISHMENT" : "RETAIL_FOOD_ESTABLISHMENT";
}

function fallbackReqs(venue: Venue): string[] {
  return venue === "event" ? TEMP_REQ : RETAIL_REQ;
}

function mergeCards(cards: ResultCard[]): ResultCard[] {
  const out: ResultCard[] = [];
  for (const c of cards) {
    const key = [
      c.product,
      c.outcome,
      c.eggVariant ?? "",
      c.notAllowedKind ?? "",
      c.requirements.join("|"),
      c.flags.join("|"),
      c.labels.join("|"),
      c.body,
    ].join("::");
    const existing = out.find((o) => {
      const other = [
        o.product,
        o.outcome,
        o.eggVariant ?? "",
        o.notAllowedKind ?? "",
        o.requirements.join("|"),
        o.flags.join("|"),
        o.labels.join("|"),
        o.body,
      ].join("::");
      return other === key && o.buyers.join() === c.buyers.join();
    });
    if (existing && c.outcome !== "CHICKEN_EGGS") {
      existing.venues = unique([...existing.venues, ...c.venues]);
      existing.tools = unique([...existing.tools, ...c.tools]) as FreeToolId[];
    } else if (existing && c.outcome === "CHICKEN_EGGS" && existing.eggVariant === c.eggVariant) {
      existing.venues = unique([...existing.venues, ...c.venues]);
    } else {
      out.push({ ...c, venues: [...c.venues], flags: [...c.flags], tools: [...c.tools] });
    }
  }
  return out;
}

function addOutOfState(cards: ResultCard[], a: CheckerAnswers): ResultCard[] {
  if (!a.q5.includes("deliver_out")) return cards;
  const extra: ResultCard[] = [];
  let addedHbvHomestead = false;
  for (const c of cards) {
    const hbvOrHomestead = c.outcome === "HOME_BASED_VENDOR" || c.outcome === "HOMESTEAD_SMALL_FARM";
    if (hbvOrHomestead && !addedHbvHomestead) {
      extra.push(
        card({
          outcome: "OUT_OF_STATE_SALES",
          product: c.product,
          productLabel: c.productLabel,
          heading: OUTCOME_COPY.OUT_OF_STATE_SALES.heading,
          body: OUTCOME_COPY.OUT_OF_STATE_SALES.body,
          venues: [],
          buyers: ["consumer"],
          requirements: [
            "Don't ship or deliver these products to end consumers outside Indiana.",
          ],
          labels: [],
          flags: [],
          sources: [SOURCES.hbv, SOURCES.homestead],
          guide: [GUIDE.home, GUIDE.homestead],
          tools: [],
          rule: "R03",
        }),
      );
      addedHbvHomestead = true;
    } else if (
      !hbvOrHomestead &&
      c.outcome !== "NOT_ALLOWED" &&
      c.outcome !== "PET_FOOD" &&
      c.outcome !== "NON_FOOD" &&
      c.product !== "live" &&
      c.product !== "tax" &&
      c.product !== "location"
    ) {
      c.flags = unique([...c.flags, "U25"]);
      c.notices = [
        ...c.notices,
        "The home-based and homestead laws prohibit out-of-state shipping; the brief doesn't establish the rule for other categories. Confirm with the relevant agency.",
      ];
      c.guide = uniqueGuide([...c.guide, GUIDE.open]);
    }
  }
  return [...extra, ...cards];
}

function uniqueGuide(links: GuideLink[]): GuideLink[] {
  const seen = new Set<string>();
  return links.filter((l) => {
    if (seen.has(l.anchor)) return false;
    seen.add(l.anchor);
    return true;
  });
}

function giftBasketNotice(a: CheckerAnswers, cards: ResultCard[]): void {
  if (a.q19 !== "own" && a.q19 !== "mixed") return;
  for (const c of cards) {
    if (c.outcome === "NOT_ALLOWED" || c.product === "pet" || c.product === "nonfood") continue;
    c.flags = unique([...c.flags, "U14"]);
    c.notices = [
      ...c.notices,
      "Each item must meet its own rules. Where a path prohibits resale, items from other producers may count as resale. Check DOR's bundled-transaction rule.",
    ];
    c.guide = uniqueGuide([...c.guide, GUIDE.baskets, GUIDE.labelBaskets]);
  }
}

function deliveryAddOns(a: CheckerAnswers, cards: ResultCard[]): void {
  for (const c of cards) {
    if (c.outcome === "HOME_BASED_VENDOR" && a.q5.includes("deliver_in")) {
      c.notices = [
        ...c.notices,
        "If you ship or deliver within Indiana, seal the package so the buyer can tell if it was tampered with, and keep each buyer's shipping or delivery address for at least one year.",
      ];
    }
    if (c.outcome === "HOMESTEAD_SMALL_FARM") {
      if (a.q5.includes("deliver_in")) {
        c.requirements = unique([
          ...c.requirements,
          "ANSI-accredited food handler certificate is required because you ship or deliver.",
        ]);
      }
      if (c.venues.includes("online") || a.q4.includes("online")) {
        c.flags = unique([...c.flags, "U1"]);
      }
    }
    if (
      (c.outcome === "POULTRY_EXEMPT" || c.outcome === "POULTRY_LIMITED_PERMIT" || c.outcome === "RABBIT") &&
      (a.q5.includes("deliver_in") || a.q5.includes("deliver_out") || a.q4.includes("online") || a.q4.includes("property"))
    ) {
      c.flags = unique([...c.flags, "U20"]);
    }
  }
}

function taxCard(a: CheckerAnswers, productCards: ResultCard[]): ResultCard {
  const taxable =
    a.q20.includes("candy") ||
    a.q20.includes("soft_drinks") ||
    a.q20.includes("prepared") ||
    a.q20.includes("taxable_goods");
  const forceRegister = a.q2.includes("prepared") || a.q2.includes("nonfood");
  const unsure = a.q20.includes("unsure");
  const baskets = a.q19 === "own" || a.q19 === "mixed";
  const tools = unique(productCards.flatMap((c) => c.tools)) as FreeToolId[];

  if (taxable || (a.q20.includes("none") && forceRegister)) {
    return card({
      outcome: "TAX_REGISTER",
      product: "tax",
      productLabel: PRODUCT_LABELS.tax,
      heading: OUTCOME_COPY.TAX_REGISTER.heading,
      body: OUTCOME_COPY.TAX_REGISTER.body,
      venues: [],
      buyers: [],
      requirements: ["Register with DOR as a retail merchant and collect sales tax on taxable items."],
      labels: [],
      flags: [],
      sources: [SOURCES.dor70, SOURCES.salesTaxLaw, SOURCES.dor29],
      guide: [GUIDE.tax],
      tools,
      rule: "R38",
    });
  }
  if (unsure || (a.q20.includes("none") && baskets)) {
    return card({
      outcome: "TAX_UNSURE",
      product: "tax",
      productLabel: PRODUCT_LABELS.tax,
      heading: OUTCOME_COPY.TAX_UNSURE.heading,
      body:
        a.q20.includes("none") && baskets
          ? "If you sell a gift basket, check DOR's bundled-transaction rule. The Indiana Department of Revenue explains which farm market products are taxable."
          : OUTCOME_COPY.TAX_UNSURE.body,
      venues: [],
      buyers: [],
      requirements: ["Point to DOR for whether your items are taxable."],
      labels: [],
      flags: ["U24"],
      sources: [SOURCES.dor70, SOURCES.dor29],
      guide: [GUIDE.tax],
      tools,
      rule: "R40",
    });
  }
  return card({
    outcome: "TAX_EXEMPT",
    product: "tax",
    productLabel: PRODUCT_LABELS.tax,
    heading: OUTCOME_COPY.TAX_EXEMPT.heading,
    body: OUTCOME_COPY.TAX_EXEMPT.body,
    venues: [],
    buyers: [],
    requirements: ["If you sell only exempt food, you don't have to register as a retail merchant."],
    labels: [],
    flags: [],
    sources: [SOURCES.dor70, SOURCES.salesTaxLaw],
    guide: [GUIDE.tax],
    tools,
    rule: "R39",
  });
}

function needsConfirm(
  product: Product,
  label: string,
  rule: string,
  flags: FlagId[],
  sources: SourceLink[],
  guide: GuideLink[],
  buyers: Buyer[],
  venues: Venue[],
  extraBody?: string,
): ResultCard {
  return card({
    outcome: "NEEDS_CONFIRMATION",
    product,
    productLabel: label,
    heading: OUTCOME_COPY.NEEDS_CONFIRMATION.heading,
    body: extraBody
      ? `${OUTCOME_COPY.NEEDS_CONFIRMATION.body} ${extraBody}`
      : OUTCOME_COPY.NEEDS_CONFIRMATION.body,
    venues,
    buyers,
    requirements: extraBody ? [extraBody] : ["Ask the official agency before you sell."],
    labels: [],
    flags: flags.length ? flags : ["U15"],
    sources,
    guide,
    tools: [],
    rule,
  });
}

function permitCards(
  product: Product,
  label: string,
  venues: Venue[],
  rule: string,
  extraReqs: string[],
  sources: SourceLink[],
  guide: GuideLink[],
  flags: FlagId[],
  toolsAllowed: boolean,
): ResultCard[] {
  const list = venues.length ? venues : (["other"] as Venue[]);
  return list.map((venue) =>
    card({
      outcome: fallbackOutcome(venue),
      product,
      productLabel: label,
      heading: OUTCOME_COPY[fallbackOutcome(venue)].heading,
      body:
        venue === "online"
          ? `${OUTCOME_COPY.RETAIL_FOOD_ESTABLISHMENT.body} Contact your county health department.`
          : OUTCOME_COPY[fallbackOutcome(venue)].heading && OUTCOME_COPY[fallbackOutcome(venue)].body,
      venues: [venue],
      buyers: ["consumer"],
      requirements: [...fallbackReqs(venue), ...extraReqs],
      labels: [],
      flags,
      sources,
      guide,
      tools: toolsForVenues([venue], toolsAllowed),
      rule,
    }),
  );
}

function evalShelf(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.shelf;
  if (business(a)) {
    cards.push(
      card({
        outcome: "WHOLESALE",
        product: "shelf",
        productLabel: label,
        heading: OUTCOME_COPY.WHOLESALE.heading,
        body: OUTCOME_COPY.WHOLESALE.body,
        venues: venuesOf(a),
        buyers: ["business"],
        requirements: [
          "Not allowed as a home-based or homestead sale. Selling beyond the end consumer can require wholesale registration with IDOH and compliance with 21 CFR 117.",
        ],
        labels: [],
        flags: ["U16"],
        sources: [SOURCES.hbv, SOURCES.homestead, SOURCES.homesteadMemo],
        guide: [GUIDE.homestead, GUIDE.home],
        tools: [],
        rule: "R02",
      }),
    );
  }
  if (!consumer(a)) return cards;

  const kinds = a.q8.length ? a.q8 : (["unsure"] as const);
  for (const kind of kinds) {
    if (kind === "unsure" || kind === "excluded") {
      cards.push(
        needsConfirm(
          "shelf",
          `${label}: ${kind === "excluded" ? "foods the home-based handbook excludes" : "not sure"}`,
          "R06",
          ["U15"],
          [SOURCES.hbv, SOURCES.handbook, SOURCES.hbvFaq, SOURCES.homestead],
          [GUIDE.home, GUIDE.homestead],
          ["consumer"],
          venuesOf(a),
          "Can't be assumed to be a home-based product. Ask IDOH or the county health department whether it fits the homestead law or needs a permitted food establishment.",
        ),
      );
      continue;
    }

    if (a.q6 === "other" || !a.q6) {
      cards.push(
        needsConfirm("shelf", label, "R16", ["U15"], [SOURCES.hbv, SOURCES.homestead], [GUIDE.compare, GUIDE.permits], ["consumer"], venuesOf(a), "Can't determine an exempt path."),
      );
      continue;
    }
    if (a.q6 === "commercial") {
      cards.push(
        ...permitCards(
          "shelf",
          label,
          venuesOf(a),
          "R11",
          ["A rented or shared commercial kitchen doesn't qualify as home-based production."],
          [SOURCES.hbvFaq, SOURCES.handbook, SOURCES.retail],
          [GUIDE.permits],
          [],
          true,
        ),
      );
      continue;
    }

    const path = a.q6 === "home" ? (a.q9 ?? "unsure") : "homestead";
    if (path === "hbv" || path === "unsure") {
      const flags: FlagId[] = ["U2", "U3"];
      if (a.q4.includes("roadside")) flags.push("U13");
      cards.push(
        card({
          outcome: "HOME_BASED_VENDOR",
          product: "shelf",
          productLabel: label,
          heading: OUTCOME_COPY.HOME_BASED_VENDOR.heading,
          body: OUTCOME_COPY.HOME_BASED_VENDOR.body,
          venues: venuesOf(a),
          buyers: ["consumer"],
          requirements: [
            ...HBV_REQ,
            "Market, festival, or fair sales only if the organizer allows home-based vendors.",
          ],
          labels: ["L1"],
          flags,
          sources: [SOURCES.hbv, SOURCES.handbook, SOURCES.hbvFaq],
          guide: [GUIDE.home, GUIDE.labelHome],
          tools: toolsForVenues(venuesOf(a), true),
          rule: "R07",
        }),
      );
      continue;
    }

    // homestead path for listed shelf foods
    if (a.q7 === "unsure" || !a.q7) {
      cards.push(
        needsConfirm(
          "shelf",
          label,
          "R12",
          ["U15"],
          [SOURCES.homestead],
          [GUIDE.homestead],
          ["consumer"],
          venuesOf(a),
          "Homestead and small farm status depends on the yearly sales cap.",
        ),
      );
      continue;
    }
    if (a.q7 === "over") {
      const extra =
        a.q6 === "home"
          ? ["If you make these foods at home, IDOH says the home-based path has no sales cap."]
          : [];
      cards.push(
        ...permitCards(
          "shelf",
          label,
          venuesOf(a),
          "R15",
          extra,
          [SOURCES.homestead, SOURCES.retail, SOURCES.homesteadMemo],
          [GUIDE.permits, GUIDE.compare],
          [],
          true,
        ),
      );
      continue;
    }

    for (const venue of venuesOf(a)) {
      if (HOMESTEAD_VENUES.includes(venue) && hsOk(a)) {
        const flags: FlagId[] = ["U8", "U9"];
        if (venue === "online") flags.unshift("U1");
        if (a.q7 === "equal") flags.push("U7");
        cards.push(
          card({
            outcome: "HOMESTEAD_SMALL_FARM",
            product: "shelf",
            productLabel: label,
            heading: OUTCOME_COPY.HOMESTEAD_SMALL_FARM.heading,
            body: OUTCOME_COPY.HOMESTEAD_SMALL_FARM.body,
            venues: [venue],
            buyers: ["consumer"],
            requirements: HOMESTEAD_REQ,
            labels: ["L2"],
            flags,
            sources: [SOURCES.homestead],
            guide: [GUIDE.homestead, GUIDE.labelHomestead],
            tools: toolsForVenues([venue], true),
            rule: a.q6 === "ag" ? "R09" : "R08",
          }),
        );
      } else if (FALLBACK_VENUES.includes(venue) && hsOk(a)) {
        const extra =
          a.q6 === "home" ? ["If you make these foods at home, the home-based path may cover these venues."] : [];
        cards.push(
          ...permitCards(
            "shelf",
            label,
            [venue],
            "R10",
            extra,
            [SOURCES.homestead, SOURCES.hbv, SOURCES.iac, SOURCES.retail],
            [GUIDE.permits, GUIDE.compare],
            [],
            true,
          ),
        );
      } else {
        cards.push(
          needsConfirm("shelf", label, "R16", ["U15"], [SOURCES.hbv, SOURCES.homestead], [GUIDE.compare, GUIDE.permits], ["consumer"], [venue]),
        );
      }
    }
  }
  return cards;
}

function evalPrepared(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.prepared;
  if (business(a)) {
    cards.push(
      card({
        outcome: "WHOLESALE",
        product: "prepared",
        productLabel: label,
        heading: OUTCOME_COPY.WHOLESALE.heading,
        body: OUTCOME_COPY.WHOLESALE.body,
        venues: venuesOf(a),
        buyers: ["business"],
        requirements: [
          "Not allowed as a home-based or homestead sale. Selling beyond the end consumer can require wholesale registration with IDOH and compliance with 21 CFR 117.",
        ],
        labels: [],
        flags: ["U16"],
        sources: [SOURCES.hbv, SOURCES.homestead, SOURCES.homesteadMemo],
        guide: [GUIDE.homestead, GUIDE.home],
        tools: [],
        rule: "R02",
      }),
    );
  }
  if (!consumer(a)) return cards;

  if (a.q6 === "other" || !a.q6) {
    cards.push(
      needsConfirm("prepared", label, "R16", ["U15"], [SOURCES.hbv, SOURCES.homestead], [GUIDE.compare, GUIDE.permits], ["consumer"], venuesOf(a), "Can't determine an exempt path."),
    );
    return cards;
  }
  if ((a.q6 === "home" || a.q6 === "ag") && (a.q7 === "unsure" || !a.q7)) {
    cards.push(
      needsConfirm(
        "prepared",
        label,
        "R12",
        ["U15"],
        [SOURCES.homestead],
        [GUIDE.homestead],
        ["consumer"],
        venuesOf(a),
        "Homestead and small farm status depends on the yearly sales cap.",
      ),
    );
    return cards;
  }

  const meatFlag: FlagId[] = a.q11 && a.q11 !== "no" ? ["U10"] : [];

  for (const venue of venuesOf(a)) {
    if (hsOk(a) && HOMESTEAD_VENUES.includes(venue)) {
      const flags: FlagId[] = ["U8", "U9", ...meatFlag];
      if (venue === "online") flags.unshift("U1");
      if (a.q7 === "equal") flags.push("U7");
      cards.push(
        card({
          outcome: "HOMESTEAD_SMALL_FARM",
          product: "prepared",
          productLabel: label,
          heading: OUTCOME_COPY.HOMESTEAD_SMALL_FARM.heading,
          body: OUTCOME_COPY.HOMESTEAD_SMALL_FARM.body,
          venues: [venue],
          buyers: ["consumer"],
          requirements: HOMESTEAD_REQ,
          labels: ["L2"],
          flags,
          sources: [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq],
          guide: [GUIDE.homestead, GUIDE.deli, GUIDE.labelHomestead],
          tools: toolsForVenues([venue], true),
          rule: "R13",
        }),
      );
    } else {
      cards.push(
        ...permitCards(
          "prepared",
          label,
          [venue],
          "R14",
          [],
          [SOURCES.homestead, SOURCES.iac, SOURCES.retail],
          [GUIDE.deli, GUIDE.permits],
          meatFlag,
          true,
        ),
      );
    }
  }
  return cards;
}

function evalProduce(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.produce;
  if (business(a)) {
    cards.push(
      needsConfirm(
        "produce",
        label,
        "R34",
        ["U16"],
        [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
        [GUIDE.permits],
        ["business"],
        venuesOf(a),
        "Ask the relevant agency about selling to businesses.",
      ),
    );
  }
  if (!consumer(a)) return cards;
  const flags: FlagId[] = [];
  const notices: string[] = [];
  if (a.q10 && a.q10 !== "lt25") flags.push("U6");
  if (a.q10 === "gte28") {
    notices.push(
      "The federal Produce Safety Rule likely applies if you grow produce usually eaten raw. Exemptions may apply.",
    );
  } else if (a.q10 === "mid") {
    notices.push("Your produce sales sit between the two figures IDOH gives for the Produce Safety Rule.");
  } else if (a.q10 === "unsure") {
    notices.push("Confirm whether the federal Produce Safety Rule applies to your produce sales.");
  }
  cards.push(
    card({
      outcome: "PRODUCE_ONLY",
      product: "produce",
      productLabel: label,
      heading: OUTCOME_COPY.PRODUCE_ONLY.heading,
      body: OUTCOME_COPY.PRODUCE_ONLY.body,
      venues: venuesOf(a),
      buyers: ["consumer"],
      requirements: [
        "No retail food establishment permit for offering only whole, uncut produce.",
        ...(a.q10 === "lt25" ? ["Your produce sales are below both figures IDOH gives."] : []),
      ],
      labels: [],
      flags,
      sources: [SOURCES.iac, SOURCES.hbv, SOURCES.produceRule, SOURCES.homesteadMemo],
      guide: [GUIDE.produce, GUIDE.tax],
      tools: toolsForVenues(venuesOf(a), true),
      notices,
      rule: "R04",
    }),
  );
  return cards;
}

function evalMeat(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.meat;
  if (a.q12Meat === "custom") {
    cards.push(
      card({
        outcome: "NOT_ALLOWED",
        product: "meat",
        productLabel: label,
        heading: OUTCOME_COPY.NOT_ALLOWED.heading,
        body: NOT_ALLOWED_BODIES.custom_meat,
        venues: venuesOf(a),
        buyers: a.q3,
        requirements: [
          'Custom-exempt meat is marked "Not for Sale" and goes only to the animal\'s owner. Sell inspected meat, or sell the live animal before slaughter.',
        ],
        labels: ["L5"],
        flags: ["U11"],
        sources: [SOURCES.boahSlaughter, SOURCES.boahInspection, SOURCES.boahMeatPoultryFaq, SOURCES.boahFlow],
        guide: [GUIDE.meat, GUIDE.hogs],
        tools: [],
        notAllowedKind: "custom_meat",
        rule: "R17",
      }),
    );
    return cards;
  }
  if (a.q12Meat === "unsure" || !a.q12Meat) {
    cards.push(
      needsConfirm(
        "meat",
        label,
        "R19",
        ["U18"],
        [SOURCES.boahMeatFaq, SOURCES.ic15175],
        [GUIDE.meat],
        a.q3,
        venuesOf(a),
        "Meat generally needs USDA FSIS or BOAH inspection.",
      ),
    );
    return cards;
  }
  if (business(a)) {
    cards.push(
      needsConfirm(
        "meat",
        label,
        "R34",
        ["U16"],
        [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
        [GUIDE.permits],
        ["business"],
        venuesOf(a),
        "Ask the relevant agency about selling to businesses.",
      ),
    );
  }
  if (!consumer(a)) return cards;

  const homesteadMeat =
    hsOk(a) && a.q13Meat === "yes" && a.q4.some((v) => v === "property" || v === "market");
  const flags: FlagId[] = ["U17"];
  if (homesteadMeat && a.q7 === "equal") flags.push("U7");
  cards.push(
    card({
      outcome: "INSPECTED_MEAT",
      product: "meat",
      productLabel: label,
      heading: OUTCOME_COPY.INSPECTED_MEAT.heading,
      body: homesteadMeat
        ? `${OUTCOME_COPY.INSPECTED_MEAT.body} You may sell as a homestead vendor or small farm: sell directly to end consumers, keep meat refrigerated, and add the homestead label alongside the intact processor packaging.`
        : `${OUTCOME_COPY.INSPECTED_MEAT.body} Check with the local health department or IDOH about a retail permit.`,
      venues: venuesOf(a),
      buyers: ["consumer"],
      requirements: homesteadMeat
        ? [
            "Keep in the processor's intact, labeled packaging with the inspection mark. Don't repackage.",
            "Sell directly to end consumers.",
            "Keep meat refrigerated.",
            "Add the homestead label alongside the intact processor packaging.",
          ]
        : [
            "Keep in the processor's intact, labeled packaging with the inspection mark. Don't repackage.",
            "Check with the local health department or IDOH about a retail permit.",
          ],
      labels: homesteadMeat ? ["L6", "L2"] : ["L6"],
      flags,
      sources: [SOURCES.boahMeatFaq, SOURCES.boahSlaughter, SOURCES.homestead, SOURCES.ic15175],
      guide: [GUIDE.meat, GUIDE.labelMeat],
      tools: toolsForVenues(venuesOf(a), true),
      rule: "R18",
    }),
  );
  return cards;
}

function evalPoultry(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.poultry;
  if (a.q12Poultry === "inspected") {
    if (business(a)) {
      cards.push(
        needsConfirm(
          "poultry",
          label,
          "R34",
          ["U16"],
          [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
          [GUIDE.permits],
          ["business"],
          venuesOf(a),
          "Ask the relevant agency about selling to businesses.",
        ),
      );
    }
    if (consumer(a)) {
      const homesteadMeat =
        hsOk(a) && a.q13Poultry === "yes" && a.q4.some((v) => v === "property" || v === "market");
      const flags: FlagId[] = ["U17"];
      if (homesteadMeat && a.q7 === "equal") flags.push("U7");
      cards.push(
        card({
          outcome: "INSPECTED_MEAT",
          product: "poultry",
          productLabel: label,
          heading: OUTCOME_COPY.INSPECTED_MEAT.heading,
          body: homesteadMeat
            ? `${OUTCOME_COPY.INSPECTED_MEAT.body} You may sell as a homestead vendor or small farm: sell directly to end consumers, keep meat refrigerated, and add the homestead label alongside the intact processor packaging.`
            : `${OUTCOME_COPY.INSPECTED_MEAT.body} Check with the local health department or IDOH about a retail permit.`,
          venues: venuesOf(a),
          buyers: ["consumer"],
          requirements: [
            "Keep in the processor's intact, labeled packaging with the inspection mark. Don't repackage.",
          ],
          labels: homesteadMeat ? ["L6", "L2"] : ["L6"],
          flags,
          sources: [SOURCES.boahMeatFaq, SOURCES.boahSlaughter, SOURCES.homestead, SOURCES.ic15175],
          guide: [GUIDE.meat, GUIDE.labelMeat],
          tools: toolsForVenues(venuesOf(a), true),
          rule: "R18",
        }),
      );
    }
    return cards;
  }

  const birds = a.q14.length ? a.q14 : (["common"] as const);
  for (const bird of birds) {
    if (bird === "quail") {
      cards.push(
        needsConfirm(
          "poultry",
          "Quail",
          "R21",
          ["U19"],
          [SOURCES.hbvFaq],
          [GUIDE.poultry],
          a.q3,
          venuesOf(a),
          "IDOH's 2022 FAQ says quail must be inspected before sale.",
        ),
      );
      continue;
    }

    const venues = venuesOf(a);
    const venueOk = venues.some((v) => v === "property" || v === "market" || v === "roadside" || v === "online");
    const onlyBadVenue = venues.length > 0 && venues.every((v) => v === "event" || v === "other");

    if (
      a.q13Poultry === "yes" &&
      a.q15 === "lt1000" &&
      consumer(a) &&
      !business(a) &&
      venueOk &&
      !onlyBadVenue
    ) {
      const okVenues = venues.filter((v) => v === "property" || v === "market" || v === "roadside" || v === "online");
      cards.push(
        card({
          outcome: "POULTRY_EXEMPT",
          product: "poultry",
          productLabel: label,
          heading: OUTCOME_COPY.POULTRY_EXEMPT.heading,
          body: OUTCOME_COPY.POULTRY_EXEMPT.body,
          venues: okVenues,
          buyers: ["consumer"],
          requirements: [
            "No inspection under the fewer-than-1,000-birds exemption, if conditions are met.",
            "Direct to end consumers only.",
            "Frozen at market or roadside stand; refrigerated on the farm through delivery.",
            ...(okVenues.includes("online")
              ? ["BOAH allows direct delivery. Confirm online sales with BOAH or your county health department."]
              : []),
          ],
          labels: ["L3"],
          flags: okVenues.includes("online") ? ["U20"] : [],
          sources: [SOURCES.boahMeatFaq, SOURCES.hbv, SOURCES.boahMarket],
          guide: [GUIDE.poultry, GUIDE.labelMeat],
          tools: toolsForVenues(okVenues, true),
          rule: "R22",
        }),
      );
      const leftover = venues.filter((v) => v === "event" || v === "other");
      if (leftover.length) {
        cards.push(
          needsConfirm(
            "poultry",
            label,
            "R24",
            ["U18"],
            [SOURCES.boahMeatFaq, SOURCES.boahMarket, SOURCES.ic15175],
            [GUIDE.poultry],
            ["consumer"],
            leftover,
            "Ask BOAH Meat & Poultry Inspection whether inspection or a permit is required.",
          ),
        );
      }
      continue;
    }

    if (a.q13Poultry === "yes" && a.q15 === "mid" && venueOk && !onlyBadVenue) {
      const okVenues = venues.filter((v) => v === "property" || v === "market" || v === "roadside" || v === "online");
      cards.push(
        card({
          outcome: "POULTRY_LIMITED_PERMIT",
          product: "poultry",
          productLabel: label,
          heading: OUTCOME_COPY.POULTRY_LIMITED_PERMIT.heading,
          body: OUTCOME_COPY.POULTRY_LIMITED_PERMIT.body,
          venues: okVenues,
          buyers: a.q3,
          requirements: [
            "BOAH Limited Permit – Household Consumer (HC) for consumer sales.",
            "BOAH Limited Permit – Retail HRI for sales to stores, restaurants, hotels, and institutions, with food safety plan and training conditions.",
            "Consumer sale temperatures: frozen at market or roadside stand; refrigerated on the farm through delivery.",
          ],
          labels: ["L3"],
          flags: okVenues.includes("online") ? ["U20"] : [],
          sources: [SOURCES.boahMarket, SOURCES.ic15175, SOURCES.hbv],
          guide: [GUIDE.poultry, GUIDE.labelMeat],
          tools: toolsForVenues(okVenues, true),
          rule: "R23",
        }),
      );
      continue;
    }

    cards.push(
      needsConfirm(
        "poultry",
        label,
        "R24",
        ["U18"],
        [SOURCES.boahMeatFaq, SOURCES.boahMarket, SOURCES.ic15175],
        [GUIDE.poultry],
        a.q3,
        venues,
        "Ask BOAH Meat & Poultry Inspection whether inspection or a permit is required.",
      ),
    );
  }
  return cards;
}

function evalRabbit(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.rabbit;
  if (business(a) && !consumer(a)) {
    cards.push(
      needsConfirm(
        "rabbit",
        label,
        "R26",
        ["U18"],
        [SOURCES.hbv, SOURCES.ic15175],
        [GUIDE.poultry],
        ["business"],
        venuesOf(a),
        "Ask BOAH or the county health department.",
      ),
    );
    return cards;
  }
  if (business(a)) {
    cards.push(
      needsConfirm(
        "rabbit",
        label,
        "R26",
        ["U18"],
        [SOURCES.hbv, SOURCES.ic15175],
        [GUIDE.poultry],
        ["business"],
        venuesOf(a),
        "Ask BOAH or the county health department.",
      ),
    );
  }
  if (!consumer(a)) return cards;
  const venues = venuesOf(a);
  const ok = venues.filter((v) => v === "property" || v === "market" || v === "roadside");
  if (a.q16 === "yes" && ok.length) {
    cards.push(
      card({
        outcome: "RABBIT",
        product: "rabbit",
        productLabel: label,
        heading: OUTCOME_COPY.RABBIT.heading,
        body: OUTCOME_COPY.RABBIT.body,
        venues: ok,
        buyers: ["consumer"],
        requirements: [
          "Limited sales on the farm, at farmers markets, and at roadside stands.",
          "Frozen at market or roadside stand; refrigerated on the farm through delivery.",
        ],
        labels: ["L4"],
        flags: ["U5"],
        sources: [SOURCES.hbv, SOURCES.boahMeatPoultryFaq, SOURCES.boahMarket],
        guide: [GUIDE.poultry, GUIDE.labelRabbit],
        tools: toolsForVenues(ok, true),
        rule: "R25",
      }),
    );
    const leftover = venues.filter((v) => v !== "property" && v !== "market" && v !== "roadside");
    if (leftover.length) {
      cards.push(
        needsConfirm("rabbit", label, "R26", ["U18"], [SOURCES.hbv, SOURCES.ic15175], [GUIDE.poultry], ["consumer"], leftover, "Ask BOAH or the county health department."),
      );
    }
    return cards;
  }
  cards.push(
    needsConfirm("rabbit", label, "R26", ["U18"], [SOURCES.hbv, SOURCES.ic15175], [GUIDE.poultry], ["consumer"], venues, "Ask BOAH or the county health department."),
  );
  return cards;
}

function evalEggs(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.eggs;
  if (business(a)) {
    cards.push(
      needsConfirm(
        "eggs",
        label,
        "R34",
        ["U16"],
        [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
        [GUIDE.permits],
        ["business"],
        venuesOf(a),
        "Ask the relevant agency about selling to businesses.",
      ),
    );
  }
  if (!consumer(a)) return cards;

  for (const venue of venuesOf(a)) {
    let variant: EggVariant = "retail_permit";
    let rule = "R29";
    let tools: FreeToolId[] = ["HS", "MD"];
    let flags: FlagId[] = ["U21"];
    let sources: SourceLink[] = [SOURCES.eggBoard, SOURCES.eggApp];
    let requirements = [
      "Indiana State Egg Board retail permit likely required. Online sales with delivery or shipping count as retail.",
    ];

    const handoffOnly = a.q5.length === 1 && a.q5[0] === "handoff";
    if (a.q17 === "yes" && venue === "property" && handoffOnly) {
      variant = "no_license";
      rule = "R27";
      tools = ["HS"];
      flags = [];
      sources = [SOURCES.eggsLaw, SOURCES.eggBoard];
      requirements = [
        "No egg license when eggs from your own flock are sold and picked up on the premises where produced.",
      ];
    } else if (a.q17 === "yes" && venue === "market" && !a.q5.includes("deliver_in")) {
      variant = "market_permit";
      rule = "R28";
      tools = ["MD"];
      flags = [];
      sources = [SOURCES.eggsLaw, SOURCES.eggBoard, SOURCES.eggApp];
      requirements = ["Indiana State Egg Board farmers market retail permit may be required."];
    }

    cards.push(
      card({
        outcome: "CHICKEN_EGGS",
        product: "eggs",
        productLabel: label,
        heading: OUTCOME_COPY.CHICKEN_EGGS.heading,
        body: EGG_BODIES[variant],
        venues: [venue],
        buyers: ["consumer"],
        requirements,
        labels: [],
        flags,
        sources,
        guide: [GUIDE.eggs],
        tools,
        eggVariant: variant,
        rule,
      }),
    );
  }
  return cards;
}

function evalDairy(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const kinds = a.q18.length ? a.q18 : [];
  for (const kind of kinds) {
    if (kind === "raw" || kind === "ice_cream") {
      const notAllowedKind: NotAllowedKind = kind === "raw" ? "raw_milk" : "ice_cream";
      cards.push(
        card({
          outcome: "NOT_ALLOWED",
          product: "dairy",
          productLabel: kind === "raw" ? "Raw milk for people to drink" : "Homemade ice cream",
          heading: OUTCOME_COPY.NOT_ALLOWED.heading,
          body: NOT_ALLOWED_BODIES[notAllowedKind],
          venues: venuesOf(a),
          buyers: a.q3,
          requirements:
            kind === "raw"
              ? ["Raw milk for human consumption can't be sold or advertised for that use."]
              : ["Homemade ice cream can't be sold, according to BOAH."],
          labels: [],
          flags: [],
          sources: kind === "raw" ? [SOURCES.rawMilk, SOURCES.dairyFaq, SOURCES.dairyLaw] : [SOURCES.dairyFaq],
          guide: [GUIDE.dairy],
          tools: [],
          notAllowedKind,
          rule: "R31",
        }),
      );
      continue;
    }
    if (business(a)) {
      cards.push(
        needsConfirm(
          "dairy",
          kind === "aged" ? "Aged cheese" : "Pasteurized milk or dairy",
          "R34",
          ["U16"],
          [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
          [GUIDE.permits],
          ["business"],
          venuesOf(a),
          "Ask the relevant agency about selling to businesses.",
        ),
      );
    }
    if (!consumer(a)) continue;
    if (kind === "pasteurized") {
      cards.push(
        card({
          outcome: "DAIRY_PERMIT",
          product: "dairy",
          productLabel: "Pasteurized milk or dairy",
          heading: OUTCOME_COPY.DAIRY_PERMIT.heading,
          body: OUTCOME_COPY.DAIRY_PERMIT.body,
          venues: venuesOf(a),
          buyers: ["consumer"],
          requirements: [
            "Milk or milk products must be pasteurized with approved equipment.",
            "A farm bottling and selling its own milk must meet Grade A requirements and hold a BOAH permit.",
          ],
          labels: [],
          flags: ["U22"],
          sources: [SOURCES.dairyLaw, SOURCES.dairyFaq],
          guide: [GUIDE.dairy],
          tools: toolsForVenues(venuesOf(a), true),
          rule: "R32",
        }),
      );
    } else {
      cards.push(
        needsConfirm(
          "dairy",
          "Cheese made from unpasteurized milk and aged",
          "R33",
          ["U22"],
          [SOURCES.dairyLaw],
          [GUIDE.dairy],
          ["consumer"],
          venuesOf(a),
          "Narrow exception for certain aged cheeses, such as cheddar cured at least 60 days.",
        ),
      );
    }
  }
  return cards;
}

function evalLive(a: CheckerAnswers): ResultCard[] {
  const cards: ResultCard[] = [];
  const label = PRODUCT_LABELS.live;
  if (business(a)) {
    cards.push(
      needsConfirm(
        "live",
        label,
        "R34",
        ["U16"],
        [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
        [GUIDE.permits],
        ["business"],
        [],
        "Ask the relevant agency about selling to businesses.",
      ),
    );
  }
  if (!consumer(a) && a.q3.length) return cards;
  cards.push(
    card({
      outcome: "LIVE_ANIMAL_SALE",
      product: "live",
      productLabel: label,
      heading: OUTCOME_COPY.LIVE_ANIMAL_SALE.heading,
      body: OUTCOME_COPY.LIVE_ANIMAL_SALE.body,
      venues: [],
      buyers: ["consumer"],
      requirements: [
        "Buyer or buyers own the live animal before slaughter and through custom processing.",
        "The plant charges for processing.",
        'Meat goes to the owners\' households and is marked "Not for Sale".',
      ],
      labels: ["L5"],
      flags: ["U11"],
      sources: [SOURCES.boahFlow, SOURCES.boahSlaughter],
      guide: [GUIDE.hogs, GUIDE.meat],
      tools: ["HS", "MD"],
      rule: "R20",
    }),
  );
  return cards;
}

export function evaluateChecker(answers: CheckerAnswers): CheckerReport {
  cardSeq = 0;
  if (answers.q1 === "out") {
    return {
      outsideIndiana: true,
      intro: null,
      cards: [
        card({
          outcome: "OUTSIDE_INDIANA",
          product: "location",
          productLabel: PRODUCT_LABELS.location,
          heading: OUTCOME_COPY.OUTSIDE_INDIANA.heading,
          body: OUTCOME_COPY.OUTSIDE_INDIANA.body,
          venues: [],
          buyers: [],
          requirements: [],
          labels: [],
          flags: [],
          sources: [SOURCES.hbv, SOURCES.homestead],
          guide: [GUIDE.start],
          tools: [],
          rule: "R01",
        }),
      ],
      tax: null,
      lastChecked: LAST_CHECKED,
      notLegalAdvice: CHECKER_NOT_LEGAL_ADVICE,
    };
  }

  const cards: ResultCard[] = [];
  for (const product of answers.q2) {
    if (product === "pet") {
      cards.push(
        card({
          outcome: "PET_FOOD",
          product: "pet",
          productLabel: PRODUCT_LABELS.pet,
          heading: OUTCOME_COPY.PET_FOOD.heading,
          body: OUTCOME_COPY.PET_FOOD.body,
          venues: [],
          buyers: [],
          requirements: ["Regulated by the Office of Indiana State Chemist."],
          labels: [],
          flags: ["U23"],
          sources: [SOURCES.homesteadMemo],
          guide: [GUIDE.dairy],
          tools: [],
          rule: "R35",
        }),
      );
    } else if (product === "nonfood") {
      cards.push(
        card({
          outcome: "NON_FOOD",
          product: "nonfood",
          productLabel: PRODUCT_LABELS.nonfood,
          heading: OUTCOME_COPY.NON_FOOD.heading,
          body: OUTCOME_COPY.NON_FOOD.body,
          venues: [],
          buyers: [],
          requirements: [
            "Arts, crafts, candles, cut flowers, and decorative items are taxable; sellers must register as retail merchants.",
          ],
          labels: [],
          flags: [],
          sources: [SOURCES.dor70],
          guide: [GUIDE.tax],
          tools: ["HS", "MD"],
          rule: "R36",
        }),
      );
    } else if (product === "unknown") {
      if (business(answers)) {
        cards.push(
          card({
            outcome: "WHOLESALE",
            product: "unknown",
            productLabel: PRODUCT_LABELS.unknown,
            heading: OUTCOME_COPY.WHOLESALE.heading,
            body: OUTCOME_COPY.WHOLESALE.body,
            venues: venuesOf(answers),
            buyers: ["business"],
            requirements: [
              "Not allowed as a home-based or homestead sale. Selling beyond the end consumer can require wholesale registration with IDOH and compliance with 21 CFR 117.",
            ],
            labels: [],
            flags: ["U16"],
            sources: [SOURCES.hbv, SOURCES.homestead, SOURCES.homesteadMemo],
            guide: [GUIDE.homestead, GUIDE.home],
            tools: [],
            rule: "R02",
          }),
        );
      }
      if (consumer(answers) || answers.q3.length === 0) {
        cards.push(
          needsConfirm(
            "unknown",
            PRODUCT_LABELS.unknown,
            "R37",
            ["U15"],
            [SOURCES.vendorPage, SOURCES.retail],
            [GUIDE.start],
            ["consumer"],
            venuesOf(answers),
            "Ask IDOH or the county health department to classify the product.",
          ),
        );
      }
    } else if (product === "other_eggs") {
      if (business(answers)) {
        cards.push(
          needsConfirm(
            "other_eggs",
            PRODUCT_LABELS.other_eggs,
            "R34",
            ["U16"],
            [SOURCES.homestead, SOURCES.homesteadMemo, SOURCES.boahMeatFaq, SOURCES.ic15175],
            [GUIDE.permits],
            ["business"],
            venuesOf(answers),
            "Ask the relevant agency about selling to businesses.",
          ),
        );
      }
      if (consumer(answers) || answers.q3.length === 0) {
        cards.push(
          needsConfirm(
            "other_eggs",
            PRODUCT_LABELS.other_eggs,
            "R30",
            ["U4"],
            [SOURCES.hbvFaq, SOURCES.handbook, SOURCES.homesteadMemo, SOURCES.eggBoard],
            [GUIDE.eggs],
            ["consumer"],
            venuesOf(answers),
            "Official sources conflict. Don't state one requirement.",
          ),
        );
      }
    } else if (product === "shelf") cards.push(...evalShelf(answers));
    else if (product === "prepared") cards.push(...evalPrepared(answers));
    else if (product === "produce") cards.push(...evalProduce(answers));
    else if (product === "meat") cards.push(...evalMeat(answers));
    else if (product === "poultry") cards.push(...evalPoultry(answers));
    else if (product === "rabbit") cards.push(...evalRabbit(answers));
    else if (product === "eggs") cards.push(...evalEggs(answers));
    else if (product === "dairy") cards.push(...evalDairy(answers));
    else if (product === "live") cards.push(...evalLive(answers));
  }

  let merged = mergeCards(cards);
  merged = addOutOfState(merged, answers);
  giftBasketNotice(answers, merged);
  deliveryAddOns(answers, merged);
  merged.sort((a, b) => SEVERITY[a.outcome] - SEVERITY[b.outcome]);

  const tax = answers.q1 === "in" ? taxCard(answers, merged) : null;
  const productCount = merged.filter((c) => c.product !== "location").length;

  return {
    outsideIndiana: false,
    intro: productCount > 1 ? "Here's what we found for each product." : null,
    cards: merged,
    tax,
    lastChecked: LAST_CHECKED,
    notLegalAdvice: CHECKER_NOT_LEGAL_ADVICE,
  };
}

export function outcomeSummary(report: CheckerReport): string {
  const ids = [...report.cards.map((c) => c.outcome), report.tax?.outcome].filter(Boolean);
  return unique(ids as string[]).join(",");
}
