import { LAST_CHECKED } from "@/lib/vendor";
import type { FlagId, GuideLink, LabelId, OutcomeId, SourceLink } from "./types";

export { LAST_CHECKED };

export const SOURCES = {
  hbv: { label: "IC 16-42-5.3", href: "https://iga.in.gov/ic/2026/Title_16/Article_42/Chapter_5.3.pdf" },
  homestead: { label: "IC 16-42-5.4", href: "https://iga.in.gov/ic/2026/Title_16/Article_42/Chapter_5.4.pdf" },
  handbook: {
    label: "IDOH/Purdue handbook",
    href: "https://www.in.gov/health/food-protection/files/Indiana-Home-Based-Vendor-Handbook-2.pdf",
  },
  hbvFaq: {
    label: "IDOH home-based vendor FAQ",
    href: "https://www.in.gov/health/food-protection/files/Home-Based-Vendors-FAQ-FINAL.pdf",
  },
  homesteadMemo: {
    label: "IDOH homestead memo",
    href: "https://www.in.gov/dA/2f8aa95b06/Indiana-Home-and-Small-Farm-Food-Processor-Guidance.pdf",
  },
  vendorPage: {
    label: "IDOH vendor page",
    href: "https://www.in.gov/health/food-protection/retail/home-based-and-homestead-vendor",
  },
  retail: {
    label: "IDOH retail food business",
    href: "https://www.in.gov/health/food-protection/retail/how-to-start-a-retail-food-business",
  },
  iac: {
    label: "410 IAC 7-26",
    href: "https://www.in.gov/dA/645f3234fb/Retail-Food-Establishment-Sanitation-Requirements-410-IAC-7-26-3.pdf",
  },
  produceRule: {
    label: "IDOH Produce Safety Rule",
    href: "https://www.in.gov/health/food-protection/produce/indiana-produce-safety-program/food-safety-modernization-act-produce-safety-rule",
  },
  boahMeatFaq: {
    label: "BOAH homestead meat FAQ",
    href: "https://www.in.gov/boah/files/Homestead%20Sales%20of%20Meat-Poultry%20FAQs%208-2026.pdf",
  },
  boahMarket: {
    label: "BOAH farmers market sheet",
    href: "https://www.in.gov/boah/files/Farmer%20Mkt%20Sale%20of%20Meat-Poultry-Rabbit%202024b.pdf",
  },
  boahSlaughter: {
    label: "BOAH slaughter bulletin",
    href: "https://www.in.gov/boah/files/BOAH_Livestock_Slaughter_Bulletin.pdf",
  },
  boahInspection: {
    label: "BOAH inspection types",
    href: "https://www.in.gov/boah/meat-and-poultry-inspection/types-of-meat-and-poultry-inspection",
  },
  boahMeatPoultryFaq: {
    label: "BOAH meat and poultry FAQ",
    href: "https://www.in.gov/boah/consumer-information-dairy-meat-and-poultry/meat-and-poultry-products-frequently-asked-questions",
  },
  boahFlow: {
    label: "BOAH flow chart",
    href: "https://www.in.gov/boah/files/meat-inspection-flow-chart-COLOR.pdf",
  },
  ic15175: { label: "IC 15-17-5", href: "https://iga.in.gov/ic/2026/Title_15/Article_17/Chapter_5.pdf" },
  eggsLaw: { label: "IC 16-42-11", href: "https://iga.in.gov/ic/2026/Title_16/Article_42/Chapter_11.pdf" },
  eggBoard: { label: "Egg Board licensing", href: "https://ag.purdue.edu/ansc/iseb/licensing.html" },
  eggApp: {
    label: "Egg Board permit application",
    href: "https://ag.purdue.edu/department/ansc/iseb/_docs/licensing/2026-farm-market-application.pdf",
  },
  rawMilk: {
    label: "BOAH raw milk advisory",
    href: "https://www.in.gov/dA/773033e166/Raw-Milk-Advisory-3-2026.pdf",
  },
  dairyFaq: {
    label: "BOAH dairy FAQ",
    href: "https://www.in.gov/boah/consumer-information-dairy-meat-and-poultry/milk-and-dairy-products-frequently-asked-questions",
  },
  dairyLaw: { label: "IC 15-18-1", href: "https://iga.in.gov/ic/2026/Title_15/Article_18/Chapter_1.pdf" },
  dor70: { label: "DOR Bulletin #70", href: "https://www.in.gov/dor/files/sib70.pdf" },
  dor29: { label: "DOR Bulletin #29", href: "https://www.in.gov/dor/files/reference/sib29.pdf" },
  salesTaxLaw: { label: "IC 6-2.5-5-20", href: "https://iga.in.gov/ic/2026/Title_6/Article_2.5/Chapter_5.pdf" },
  hancockTemp: {
    label: "Hancock County temporary permit",
    href: "https://hancockin.gov/DocumentCenter/View/170/Application-for-Temporary-Food-Permit-PDF",
  },
} as const satisfies Record<string, SourceLink>;

export const CONTACTS = {
  idoh: SOURCES.vendorPage,
  county: SOURCES.retail,
  boahMeat: SOURCES.boahMeatPoultryFaq,
  boahDairy: SOURCES.dairyFaq,
  eggBoard: SOURCES.eggBoard,
  dor: SOURCES.dor70,
  produce: SOURCES.produceRule,
} as const;

export const GUIDE = {
  start: { label: "Getting started", anchor: "getting-started" },
  home: { label: "Home-based vendors", anchor: "home-based-vendor" },
  homestead: { label: "Homestead vendors and small farms", anchor: "homestead-vendor" },
  compare: { label: "Home-based or homestead?", anchor: "compare" },
  produce: { label: "Produce-only vendors", anchor: "produce-only" },
  eggs: { label: "Eggs", anchor: "eggs" },
  poultry: { label: "Poultry and rabbit", anchor: "poultry-and-rabbit" },
  meat: { label: "Meat, live hogs and hog shares", anchor: "meat-and-hogs" },
  deli: { label: "Deli and prepared foods", anchor: "deli-and-prepared-foods" },
  dairy: { label: "Dairy and raw milk", anchor: "dairy" },
  permits: { label: "Retail and temporary permits", anchor: "retail-and-temporary-permits" },
  labels: { label: "Labels", anchor: "labels" },
  labelHome: { label: "Home-based vendor label", anchor: "label-home-based" },
  labelHomestead: { label: "Homestead vendor and small farm label", anchor: "label-homestead" },
  labelMeat: { label: "Meat and poultry labels", anchor: "label-meat-poultry" },
  labelRabbit: { label: "Rabbit labels", anchor: "label-rabbit" },
  labelBaskets: { label: "Gift basket labels", anchor: "label-baskets" },
  tax: { label: "Sales tax", anchor: "sales-tax" },
  baskets: { label: "Gift baskets", anchor: "gift-baskets" },
  hogs: { label: "Hog season", anchor: "hog-season" },
  open: { label: "Open questions", anchor: "open-questions" },
} as const satisfies Record<string, GuideLink>;

export const LABELS: Record<
  LabelId,
  { use: string; contents: string; statements: string[]; sources: SourceLink[] }
> = {
  L1: {
    use: "Home-based vendor",
    contents:
      "Label on packaged food, or sign for unpackaged food: producer name and address; common or usual name; ingredients in descending order by weight; net weight or volume; date processed; statement in at least 10-point type. The handbook says to use the primary residence address, not a PO Box. Allergens are encouraged but not required by the HBV rule.",
    statements: [
      "This product is home produced and processed and the production area has not been inspected by the Indiana Department of Health. NOT FOR RESALE.",
    ],
    sources: [SOURCES.hbv, SOURCES.handbook],
  },
  L2: {
    use: "Homestead vendor or small farm",
    contents:
      "Label on packaged homemade food, or sign for unpackaged homemade food: producer name; producer address; ingredients in descending order by weight; description of the product; description of allergens that might have come in contact with the food; statement in at least 10-point type.",
    statements: [
      "This product was produced by a homestead vendor or the owner of a small farm that is exempt from government licensing and inspection.",
    ],
    sources: [SOURCES.homestead],
  },
  L3: {
    use: "Exempt poultry",
    contents:
      "Product name, ingredients, quantity, producer name and address, packing date, and an exemption statement. BOAH gives the statement as an example.",
    statements: ["Exempt from inspection under IC 15-17-5-11."],
    sources: [SOURCES.boahMarket],
  },
  L4: {
    use: "Rabbit",
    contents:
      "The statute requires the labels in IC 16-42-5.3, which point to L1. BOAH's market sheet gives different wording. Show both and always attach U5.",
    statements: [
      "This product is home produced and processed and the production area has not been inspected by the Indiana Department of Health. NOT FOR RESALE.",
      "This product is home-produced and processed in a production area not inspected by IDOH.",
    ],
    sources: [SOURCES.hbv, SOURCES.boahMarket],
  },
  L5: {
    use: "Custom-exempt meat",
    contents: "Mark the product. Return it only to the animal's owner.",
    statements: ["Not for Sale"],
    sources: [SOURCES.boahSlaughter],
  },
  L6: {
    use: "Inspected meat",
    contents: "Keep the processor's intact packaging and mark of inspection. The brief gives no fixed statement for this label.",
    statements: [],
    sources: [SOURCES.boahMeatFaq],
  },
};

export const FLAGS: Record<FlagId, { copy: string; sendTo: string; sources: SourceLink[] }> = {
  U1: {
    copy: "Official sources disagree about whether homestead vendors and small farms can sell online. The statute names your property and farmers markets. You may ship or deliver within Indiana only if you have an ANSI food handler certificate. Confirm online sales with IDOH or your county health department.",
    sendTo: "IDOH, county",
    sources: [SOURCES.homestead, SOURCES.homesteadMemo],
  },
  U2: {
    copy: "The statement shown here comes from the current Indiana statute. IDOH's FAQ and handbook show slightly different wording. Confirm your label with your county health department or IDOH.",
    sendTo: "County, IDOH",
    sources: [SOURCES.hbv, SOURCES.handbook, SOURCES.hbvFaq],
  },
  U3: {
    copy: "The IDOH and Purdue handbook says the producer must sell home-based food in person. The statute also allows phone and internet sales. If you plan an unattended stand or want someone else to sell for you, confirm with IDOH or your county health department.",
    sendTo: "IDOH, county",
    sources: [SOURCES.handbook, SOURCES.hbv],
  },
  U4: {
    copy: "IDOH documents describe different rules for duck, quail, and other non-chicken eggs. Confirm with your county health department or IDOH before selling.",
    sendTo: "County, IDOH",
    sources: [SOURCES.hbvFaq, SOURCES.handbook, SOURCES.homesteadMemo],
  },
  U5: {
    copy: "The statute points rabbit sellers to the home-based vendor label rules. BOAH's market sheet cites a repealed provision and gives different wording. Confirm your rabbit label with BOAH or your county health department.",
    sendTo: "BOAH, county",
    sources: [SOURCES.hbv, SOURCES.boahMarket],
  },
  U6: {
    copy: "IDOH's produce page uses $28,075 in average annual produce sales, while its homestead guidance uses $25,000, to describe when the federal Produce Safety Rule may apply. Confirm with IDOH or your county health department.",
    sendTo: "IDOH Produce Safety Rule, county",
    sources: [SOURCES.produceRule, SOURCES.homesteadMemo],
  },
  U7: {
    copy: 'The statute allows up to and including $1,500,000 in yearly sales. IDOH\'s page says "under $1.5 million." Confirm with IDOH or your county health department.',
    sendTo: "IDOH, county",
    sources: [SOURCES.homestead, SOURCES.vendorPage],
  },
  U8: {
    copy: 'Homestead products must be "primarily derived from" your property or a farmers market. The statute doesn\'t define that phrase. If many ingredients come from elsewhere, confirm with IDOH or your county health department.',
    sendTo: "IDOH, county",
    sources: [SOURCES.homestead],
  },
  U9: {
    copy: "IDOH says packaged homestead foods can't be served, cut, reheated, or repackaged after packaging. This is agency guidance. Confirm packaging and sampling plans with IDOH or your county health department.",
    sendTo: "IDOH, county",
    sources: [SOURCES.homesteadMemo, SOURCES.homestead],
  },
  U10: {
    copy: "Prepared foods containing meat may fall under federal meat and poultry inspection, generally when they contain more than 2% cooked meat or 3% raw meat. Some retail exemptions exist. Confirm with BOAH.",
    sendTo: "BOAH",
    sources: [SOURCES.boahMeatFaq, SOURCES.homesteadMemo],
  },
  U11: {
    copy: "BOAH describes live animal sales, but its materials don't cover details such as written share agreements, weighing, or pricing. Confirm the details with BOAH.",
    sendTo: "BOAH",
    sources: [SOURCES.boahFlow],
  },
  U13: {
    copy: "The law defines a roadside stand by its distance from the road and the products it sells. Check the definition, and ask your county health department if you're unsure.",
    sendTo: "County",
    sources: [SOURCES.hbv],
  },
  U14: {
    copy: "We didn't find an official rule saying whether each item in a gift basket, the whole basket, or both need a label. Adding another producer's food may count as resale. Confirm with IDOH or your county health department.",
    sendTo: "IDOH, county",
    sources: [SOURCES.hbv, SOURCES.homestead],
  },
  U15: {
    copy: "We need more information to tell which rules apply. Confirm with IDOH or your county health department.",
    sendTo: "IDOH, county",
    sources: [SOURCES.vendorPage, SOURCES.retail],
  },
  U16: {
    copy: "The rules for selling to businesses depend on the product and the buyer. Confirm with IDOH or your county health department, or with BOAH for meat, poultry, or dairy.",
    sendTo: "IDOH, county, BOAH as applicable",
    sources: [SOURCES.homesteadMemo, SOURCES.ic15175],
  },
  U17: {
    copy: "BOAH tells freezer-meat sellers to check with their local health department or IDOH about any license or permit.",
    sendTo: "County, IDOH",
    sources: [SOURCES.boahMeatFaq],
  },
  U18: {
    copy: "Contact BOAH Meat & Poultry Inspection before selling.",
    sendTo: "BOAH",
    sources: [SOURCES.boahMeatFaq, SOURCES.boahMarket, SOURCES.ic15175],
  },
  U19: {
    copy: "IDOH's 2022 FAQ says quail must be inspected before sale. We haven't confirmed whether this changed after July 2026. Confirm with BOAH or IDOH.",
    sendTo: "BOAH, IDOH",
    sources: [SOURCES.hbvFaq],
  },
  U20: {
    copy: "Follow the temperature rules for where you sell. The statute says poultry and rabbit sold on the farm must be refrigerated; BOAH says on-farm poultry can be refrigerated or frozen. If you plan to deliver or sell online, confirm with BOAH or your county health department.",
    sendTo: "BOAH, county",
    sources: [SOURCES.hbv, SOURCES.boahMeatFaq, SOURCES.boahMarket],
  },
  U21: {
    copy: "Egg permit requirements depend on where and how you sell. Confirm which permit you need with the Indiana State Egg Board.",
    sendTo: "Egg Board",
    sources: [SOURCES.eggBoard, SOURCES.eggApp],
  },
  U22: {
    copy: "Dairy rules depend on the product. Confirm permits and requirements with BOAH.",
    sendTo: "BOAH dairy",
    sources: [SOURCES.dairyFaq, SOURCES.dairyLaw],
  },
  U23: {
    copy: "Pet food isn't covered by the farm and homestead food law. Contact the Office of Indiana State Chemist.",
    sendTo: "Office of Indiana State Chemist (named in the cited IDOH memo)",
    sources: [SOURCES.homesteadMemo],
  },
  U24: {
    copy: "Check with the Indiana Department of Revenue to find out whether your items are taxable.",
    sendTo: "DOR",
    sources: [SOURCES.dor70, SOURCES.dor29],
  },
  U25: {
    copy: "Confirm with IDOH, BOAH, or your county health department before shipping or delivering this product outside Indiana.",
    sendTo: "IDOH, BOAH, county",
    sources: [SOURCES.hbv, SOURCES.homestead],
  },
};

export const OUTCOME_COPY: Record<OutcomeId, { heading: string; body: string }> = {
  OUTSIDE_INDIANA: {
    heading: "This checker covers Indiana only",
    body: "This checker only covers selling in Indiana. Indiana home-based and homestead vendors also can't ship or deliver their products to customers outside Indiana.",
  },
  PRODUCE_ONLY: {
    heading: "You likely don't need a food permit for whole produce",
    body: "If you sell only whole, uncut produce, you're generally not treated as a retail food establishment. Cutting or preparing it changes the rules.",
  },
  HOME_BASED_VENDOR: {
    heading: "You likely fit the home-based vendor path",
    body: "Based on your answers, you can likely sell as an Indiana home-based vendor. You'll need a food handler certificate, a copy sent to your county health department, and the right label on your food.",
  },
  HOMESTEAD_SMALL_FARM: {
    heading: "You may fit the homestead vendor or small farm path",
    body: "Based on your answers, you may qualify as a homestead vendor or small farm under the law in effect since July 1, 2026. Sell directly to customers, stay within the yearly sales limit, and use the homestead label.",
  },
  RETAIL_FOOD_ESTABLISHMENT: {
    heading: "You'll likely need a retail food permit",
    body: "Your answers don't fit one of the exempt paths for these sales. Contact your county health department about registering as a retail food establishment. Notice is required at least 30 days before you start operating.",
  },
  TEMPORARY_FOOD_ESTABLISHMENT: {
    heading: "You'll likely need a temporary food permit",
    body: "For a festival or other single event, contact the health department in the county where the event will be held. Fees and deadlines vary by county.",
  },
  INSPECTED_MEAT: {
    heading: "Inspected meat: keep it in its original packaging",
    body: "You can sell meat that was slaughtered and processed under USDA FSIS or BOAH inspection. Keep it in the processor's intact, labeled packaging.",
  },
  LIVE_ANIMAL_SALE: {
    heading: "Selling live animals or shares of a live animal",
    body: "BOAH describes a path where the buyer owns the live animal and has it custom processed for the buyer's own household. Sell the live animal or a share of it before slaughter, not the custom-processed meat.",
  },
  POULTRY_EXEMPT: {
    heading: "Your poultry may be exempt from inspection",
    body: "You may sell fewer than 1,000 birds of your own raising each year without inspection, directly to end consumers. Keep the poultry frozen at markets and roadside stands, and label it.",
  },
  POULTRY_LIMITED_PERMIT: {
    heading: "You'll need a BOAH limited permit for poultry",
    body: "For 1,000 to 20,000 birds a year, you need a BOAH limited permit. The permit type depends on whether you sell to households or to businesses.",
  },
  RABBIT: {
    heading: "Rabbit can be sold under special rules",
    body: "Rabbits slaughtered and processed on a farm can be sold in limited sales on the farm, at farmers markets, and at roadside stands. Keep them frozen at markets and roadside stands.",
  },
  CHICKEN_EGGS: {
    heading: "Chicken eggs: check your Egg Board permit",
    body: "",
  },
  DAIRY_PERMIT: {
    heading: "Dairy follows BOAH rules",
    body: "Milk and milk products for people generally must be pasteurized. A farm that bottles and sells its own milk must meet Grade A requirements and have a BOAH permit.",
  },
  WHOLESALE: {
    heading: "Selling to businesses takes a different path",
    body: "Home-based and homestead vendors sell directly to end consumers. Selling to stores, restaurants, or other businesses can make you a wholesale establishment, which must register with IDOH.",
  },
  OUT_OF_STATE_SALES: {
    heading: "You can't ship these products outside Indiana",
    body: "Under the home-based and homestead laws, you can't ship or deliver these products to customers located outside Indiana.",
  },
  NOT_ALLOWED: {
    heading: "You can't sell this product this way",
    body: "",
  },
  NEEDS_CONFIRMATION: {
    heading: "Please check with the official agency",
    body: "We can't give you a clear answer for this product from the information available. Use the official contact below before you sell.",
  },
  PET_FOOD: {
    heading: "Pet food is regulated separately",
    body: "Pet food and pet treats are regulated by the Office of Indiana State Chemist.",
  },
  NON_FOOD: {
    heading: "Non-food items are generally subject to sales tax",
    body: "Arts, crafts, candles, cut flowers, and decorative items are taxable. Sellers of taxable items must register as retail merchants with the Indiana Department of Revenue.",
  },
  TAX_REGISTER: {
    heading: "You'll likely need to register for sales tax",
    body: "You're selling taxable items, so you'll likely need to register with the Indiana Department of Revenue as a retail merchant and collect sales tax on those items.",
  },
  TAX_EXEMPT: {
    heading: "Your food is generally exempt from sales tax",
    body: "If you sell only exempt food, you don't have to register as a retail merchant.",
  },
  TAX_UNSURE: {
    heading: "Check your sales tax requirements",
    body: "The Indiana Department of Revenue explains which farm market products are taxable.",
  },
};

export const EGG_BODIES = {
  no_license:
    "You don't need an egg license to sell your own flock's eggs to customers who pick them up where the eggs were produced.",
  market_permit: "You may need a farmers market retail permit from the Indiana State Egg Board.",
  retail_permit: "You'll likely need a retail permit from the Indiana State Egg Board to sell eggs this way.",
} as const;

export const NOT_ALLOWED_BODIES = {
  custom_meat:
    'Custom-exempt meat is marked "Not for Sale" and goes only to the animal\'s owner. You could sell inspected meat, or sell the live animal before slaughter.',
  raw_milk: "Indiana prohibits selling raw milk intended for human consumption.",
  ice_cream: "BOAH says homemade ice cream can't be sold.",
} as const;

export const HBV_REQ = [
  "No home-based food permit under IC 16-42-5.3.",
  "ANSI-accredited food handler certificate; give a copy to the county health department where you live.",
  "Use the home-based vendor label.",
  "Sell only directly to end consumers.",
  "Don't ship outside Indiana.",
  "Post labels online if selling online.",
  "Seal shipped or delivered packages and keep buyer addresses for at least one year.",
];

export const HOMESTEAD_REQ = [
  "Stay within the $1,500,000 yearly cap.",
  "Sell directly to end consumers at the property or a farmers market.",
  "Use the homestead vendor or small farm label.",
  "ANSI-accredited food handler certificate if shipping or delivering; seal packages.",
  "Don't ship outside Indiana.",
  "Refrigerate meat.",
];

export const RETAIL_REQ = [
  "Register with the regulatory authority, usually the local health department, and give notice at least 30 days before operating.",
];

export const TEMP_REQ = [
  "Contact the county health department for a temporary food permit.",
  "Applies to a retail food establishment at a single event for no more than 14 consecutive days, or at the Indiana State Fair.",
  "Fees and deadlines vary by county.",
];

export const PRODUCT_LABELS: Record<string, string> = {
  produce: "Whole, uncut fruits or vegetables",
  shelf: "Shelf-stable foods",
  prepared: "Prepared meals, sandwiches, deli items, cut produce, or refrigerated foods",
  meat: "Beef, pork, lamb, goat, or bison meat",
  live: "Live animals or shares of a live animal",
  poultry: "Poultry",
  rabbit: "Rabbit meat",
  eggs: "Chicken eggs",
  other_eggs: "Duck, quail, or other non-chicken eggs",
  dairy: "Dairy",
  pet: "Pet food or pet treats",
  nonfood: "Crafts, candles, flowers, or other non-food items",
  unknown: "Another food, or I'm not sure",
  tax: "Sales tax",
  location: "Location",
};

export const PRIMARY_OUTCOMES: OutcomeId[] = [
  "OUTSIDE_INDIANA",
  "PRODUCE_ONLY",
  "HOME_BASED_VENDOR",
  "HOMESTEAD_SMALL_FARM",
  "RETAIL_FOOD_ESTABLISHMENT",
  "TEMPORARY_FOOD_ESTABLISHMENT",
  "INSPECTED_MEAT",
  "LIVE_ANIMAL_SALE",
  "POULTRY_EXEMPT",
  "POULTRY_LIMITED_PERMIT",
  "RABBIT",
  "CHICKEN_EGGS",
  "DAIRY_PERMIT",
  "WHOLESALE",
  "OUT_OF_STATE_SALES",
  "NOT_ALLOWED",
  "NEEDS_CONFIRMATION",
  "PET_FOOD",
  "NON_FOOD",
];
