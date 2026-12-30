import { expect, test, type Page } from "@playwright/test";

const STATUTE =
  "This product is home produced and processed and the production area has not been inspected by the Indiana Department of Health. NOT FOR RESALE.";
const IDOH =
  "This product is home produced and processed, and the production area has not been inspected by the State Department of Health. NOT FOR RESALE.";
const HOMESTEAD =
  "This product was produced by a homestead vendor or the owner of a small farm that is exempt from government licensing and inspection.";

async function chooseHomeBased(page: Page) {
  await page.getByLabel("Home-based vendor (IC 16-42-5.3)").check();
}

async function fillHomeBased(page: Page) {
  await chooseHomeBased(page);
  await page.getByLabel("Producer name (required)").fill("Ryan's Kitchen");
  await page.getByLabel("Producer address (required)").fill("123 Main Street, Indianapolis, IN 46204");
  await page.getByLabel("Common or usual name of the food (required)").fill("Chocolate chip cookies");
  await page.getByLabel("Ingredients, in descending order by weight (required)").fill("flour, butter, sugar, chocolate chips");
  await page.getByLabel("Net weight or volume (required)").fill("12 oz");
  await page.getByLabel("Date processed (required)").fill("2026-12-30");
}

async function fillHomestead(page: Page) {
  await page.getByLabel("Homestead vendor or small farm (IC 16-42-5.4)").check();
  await page.getByLabel("Producer name (required)").fill("Ryan's Farm");
  await page.getByLabel("Producer address (required)").fill("45 County Road, Shelbyville, IN 46176");
  await page.getByLabel("Description of the product (required)").fill("Strawberry jam");
  await page.getByLabel("Ingredients, in descending order by weight (required)").fill("strawberries, sugar, lemon juice");
  await page.getByLabel("Allergens that might have come in contact with the food (required)").fill("None known");
}

test("label maker loads with the category choice first and no account", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Indiana food label maker");
  await expect(page.getByRole("group", { name: "1. Which label do you need?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Preview label" })).toHaveCount(0);
  await expect(page.getByText("Your label isn't saved.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Want updates on selling as an Indiana vendor?" })).toHaveCount(0);
});

test("home-based preview uses the statute statement and the wording note stays off the label", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page.getByLabel('3" × 4" · 6 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(page.getByRole("heading", { name: "Preview" })).toBeVisible();
  const preview = page.locator(".no-print .label-face").first();
  await expect(preview).toContainText("Ryan's Kitchen");
  await expect(preview).toContainText("Chocolate chip cookies");
  await expect(preview).toContainText(STATUTE);
  await expect(preview.locator(".label-statement")).toHaveCSS("font-size", "13.3333px");
  await expect(page.getByText("Confirm with your county health department or IDOH before you print or sell.")).toBeVisible();
  await expect(page.getByText("Wording note:")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the home-based label section" })).toHaveAttribute(
    "href",
    "/indiana-vendor-guide#label-home-based",
  );
  await expect(preview).not.toContainText("Wording note");
});

test("IDOH handbook wording can be selected for a home-based label", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page.getByLabel("IDOH handbook wording (Summer 2025)").check();
  await page.getByLabel('3" × 4" · 6 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(page.locator(".no-print .label-face").first()).toContainText(IDOH);
  await expect(page.getByText("This label uses the IDOH handbook wording (Summer 2025).")).toBeVisible();
});

test("homestead preview prints the IC 16-42-5.4 statement", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomestead(page);
  await page.getByLabel('3" × 4" · 6 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(page.locator(".no-print .label-face").first()).toContainText(HOMESTEAD);
  await expect(page.getByRole("note").filter({ hasText: "not legal advice" }).first()).toBeVisible();
});

test("required-field errors are listed and linked", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await chooseHomeBased(page);
  await page.getByRole("button", { name: "Preview label" }).click();
  const summary = page.getByRole("alert").filter({ hasText: "Fix these before previewing" });
  await expect(summary).toBeVisible();
  await expect(summary).toBeFocused();
  await expect(summary.getByRole("link", { name: "Enter the producer name." })).toHaveAttribute("href", "#label-producerName");
  await page.getByLabel("Homestead vendor or small farm (IC 16-42-5.4)").check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(summary.getByRole("link", { name: "Enter a description of the product." })).toBeVisible();
  await expect(
    summary.getByRole("link", {
      name: 'Enter allergens that might have come in contact with the food, or "None known" if that is true.',
    }),
  ).toBeVisible();
});

test("a 2 × 2 overflow blocks print and keeps the 10-point statement", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page
    .getByLabel("Ingredients, in descending order by weight (required)")
    .fill(Array.from({ length: 30 }, (_, i) => `ingredient ${i + 1} extra long`).join(", "));
  await page.getByLabel('2" × 2" · 20 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: 'This doesn\'t fit on a 2" × 2" label' }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Print" })).toBeDisabled();
  await expect(page.locator(".no-print .label-statement").first()).toHaveCSS("font-size", "13.3333px");
});

test("each label size tiles the stated count on a letter sheet", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  const sizes: [string, number][] = [
    ['2" × 4" · 10 per US Letter sheet', 10],
    ['3" × 4" · 6 per US Letter sheet', 6],
    ['One label per page, 4" × 6" · 1 per US Letter sheet', 1],
    ["Single sign, half page · 2 per US Letter sheet", 2],
  ];
  for (const [name, count] of sizes) {
    await page.getByLabel(name).check();
    await page.getByRole("button", { name: "Preview label" }).click();
    await expect(page.locator(".no-print .label-face")).toHaveCount(count);
  }
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true });
  expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  expect(pdf.byteLength).toBeGreaterThan(1000);
});

test("print CSS hides the form and notes", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page.getByLabel('3" × 4" · 6 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Preview label" })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  await expect(page.locator(".print-sheets .label-face").first()).toBeVisible();
  await expect(page.locator(".print-sheets .label-face")).toHaveCount(6);
  await expect(page.getByText("Wording note:")).toBeHidden();
});

test("label content is not written to storage or the URL", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page.getByRole("button", { name: "Preview label" }).click();
  const stored = await page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
    href: location.href,
    cookie: document.cookie,
  }));
  expect(stored.local).toEqual({});
  expect(stored.session).toEqual({});
  expect(stored.href).not.toContain("Ryan");
  expect(stored.cookie).toBe("");
});

test("tools hub, guide, and FAQ link to the label maker", async ({ page }) => {
  await page.goto("/tools");
  await expect(page.getByRole("link", { name: "Indiana label maker" })).toHaveAttribute("href", "/indiana-label-maker");
  await page.goto("/indiana-vendor-guide#labels");
  await expect(page.locator("#labels")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Indiana label maker" })).toHaveAttribute("href", "/indiana-label-maker");
  await page.goto("/indiana-vendor-faq#faq-labels");
  await expect(page.locator("#faq-labels").getByRole("link", { name: "Indiana label maker" })).toHaveAttribute(
    "href",
    "/indiana-label-maker",
  );
});

test("PO Box address warns and still allows preview", async ({ page }) => {
  await page.goto("/indiana-label-maker");
  await fillHomeBased(page);
  await page.getByLabel("Producer address (required)").fill("PO Box 12, Indianapolis, IN 46204");
  await expect(page.getByText("This looks like a PO Box.")).toBeVisible();
  await page.getByLabel('3" × 4" · 6 per US Letter sheet').check();
  await page.getByRole("button", { name: "Preview label" }).click();
  await expect(page.getByRole("heading", { name: "Preview" })).toBeVisible();
});
