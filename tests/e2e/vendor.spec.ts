import { expect, test } from "@playwright/test";

test("guide page keeps anchors, sources, and the not-legal-advice note", async ({ page }) => {
  await page.goto("/indiana-vendor-guide");
  await expect(page).toHaveTitle(/How to become a home vendor in Indiana/);
  await expect(page.getByRole("heading", { level: 1, name: "How to become a home vendor in Indiana" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("note").first()).toContainText("not legal advice");
  await expect(page.locator("#home-based-vendor")).toHaveCount(1);
  await expect(page.locator("#homestead-vendor")).toHaveCount(1);
  await expect(page.getByText("Last checked: 2026-12-28").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "IC 16-42-5.3" }).first()).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Do I qualify? checker" })).toHaveAttribute(
    "href",
    "/tools#checker",
  );
  await expect(page.locator("main").getByRole("link", { name: "Tool Finder" })).toHaveAttribute(
    "href",
    "/tools#tool-finder",
  );
});

test("FAQ page lists 25 questions with FAQ structured data", async ({ page }) => {
  await page.goto("/indiana-vendor-faq");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Indiana vendor FAQs");
  await expect(page.locator("main li[id^=faq-]")).toHaveCount(25);
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  expect(json).toContain("FAQPage");
  await expect(page.locator("main").getByRole("link", { name: "Do I qualify? checker" })).toHaveAttribute(
    "href",
    "/tools#checker",
  );
  await expect(page.locator("main").getByRole("link", { name: "Tool Finder" })).toHaveAttribute(
    "href",
    "/tools#tool-finder",
  );
});

test("privacy page is linked from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  await expect(page.getByText("Draft", { exact: false })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "ryan@rutledgelogic.com" })).toHaveAttribute(
    "href",
    "mailto:ryan@rutledgelogic.com",
  );
  await expect(page.getByRole("heading", { name: "Export or delete" })).toBeVisible();
  await expect(page.getByText("including your email, county, vendor type, and checker outcome names")).toBeVisible();
  await expect(page.getByText("delete the whole row, including those outcome names")).toBeVisible();
});

test("home page has no checker", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Do I qualify?" })).toHaveCount(0);
  await expect(page.locator("#checker")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open Tool Finder" })).toHaveAttribute("href", "/tools");
});

test("checker shows a produce result without asking for email first", async ({ page }) => {
  await page.goto("/tools#checker");
  await expect(page).toHaveTitle(/How to become a home vendor in Indiana/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await page.getByRole("radio", { name: "Indiana", exact: true }).check();
  await page.getByLabel("Whole, uncut fruits or vegetables").check();
  await page.getByLabel("People buying for themselves (end consumers)").check();
  await page.getByLabel("On my own property or farm, including a stand there").check();
  await page.getByLabel("I hand it to the customer in person").check();
  await page.getByLabel("Less than $25,000").check();
  await page.getByRole("radio", { name: "No", exact: true }).check();
  await page.getByLabel("None of these").check();
  await page.getByRole("button", { name: "See my results" }).click();
  await expect(page.getByRole("heading", { name: "You likely don't need a food permit for whole produce" })).toBeVisible();
  await expect(page.getByText("Not legal advice. This is general information.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Want updates on selling as an Indiana vendor?" })).toBeVisible();
  await expect(page.getByText("Email updates are not available yet.")).toBeVisible();
  await expect(page.getByText(/Showing tools for/)).toBeVisible();
  await expect(page.locator("#tool-finder")).toBeVisible();
  await expect(page.locator("section[aria-labelledby=all-tools] h3")).toHaveCount(5);
  await expect(page.locator("section[aria-labelledby=all-tools] h3").filter({ hasText: "Foxtrot Pay" })).toHaveCount(0);
});
