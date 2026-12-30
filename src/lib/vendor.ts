/** Shared dates, paths, and consent wording for the Indiana vendor pages. */

export const LAST_CHECKED = "2026-12-28";

export const GUIDE_PATH = "/indiana-vendor-guide";
export const FAQ_PATH = "/indiana-vendor-faq";
export const PRIVACY_PATH = "/privacy";
export const UNSUBSCRIBE_PATH = "/unsubscribe";
/** Niche hub: Do I qualify? checker, then Tool Finder. */
export const CHECKER_PATH = "/tools";
export const CHECKER_HREF = "/tools#checker";
export const TOOL_FINDER_HREF = "/tools#tool-finder";

export const NOT_LEGAL_ADVICE =
  "This is general information, not legal advice; confirm with your county health department.";

export const CHECKER_NOT_LEGAL_ADVICE =
  "Not legal advice. This is general information. Confirm the rules with your county health department, IDOH, BOAH, or the Indiana State Egg Board before you sell.";

/** Bump this when the consent checkbox or the paragraph under it changes. */
export const CONSENT_WORDING_VERSION = "2026-12-30.1";

export const CONSENT_CHECKBOX_LABEL =
  "Yes, I want Rutledge Logic to email me updates about Indiana vendor rules, guides, and free tools.";

export const CONSENT_DETAIL =
  'We\'ll save your email and your checker result, and your county and vendor type if you entered them. By checking this box and selecting "Save my email," you agree that Rutledge Logic may send you these emails. You can unsubscribe with one click in any email, or ask us to export or delete your information at any time.';

/** Public contact for privacy export, delete, and related requests. */
export const PRIVACY_CONTACT = "ryan@rutledgelogic.com";

export const GUIDE_ANCHORS = [
  "getting-started",
  "home-based-vendor",
  "homestead-vendor",
  "compare",
  "produce-only",
  "eggs",
  "poultry-and-rabbit",
  "meat-and-hogs",
  "deli-and-prepared-foods",
  "dairy",
  "retail-and-temporary-permits",
  "labels",
  "label-home-based",
  "label-homestead",
  "label-meat-poultry",
  "label-rabbit",
  "label-baskets",
  "sales-tax",
  "year-round",
  "winter-home-vending",
  "gift-baskets",
  "hog-season",
  "open-questions",
  "sources",
] as const;
