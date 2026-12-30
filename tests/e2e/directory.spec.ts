import { expect, test, type Page } from "@playwright/test";

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function expectTapTargets(page: Page) {
  const heights = await page.locator("main a[href]").evaluateAll((els) =>
    els
      .filter((el) => el.closest("h3") === null && getComputedStyle(el).display !== "inline")
      .map((el) => el.getBoundingClientRect().height),
  );
  expect(heights.length).toBeGreaterThan(0);
  for (const h of heights) expect(h).toBeGreaterThanOrEqual(43.5);
}

test.describe("Tool Finder", () => {
  test("lists every entry, most recently checked first, with question links (criterion 1)", async ({ page }) => {
    await page.goto("/tools");
    await expect(page.getByRole("heading", { name: "How to become a home vendor in Indiana", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tool Finder", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Do I qualify?" })).toBeVisible();
    const cards = page.locator("section[aria-labelledby=all-tools] h3");
    await expect(cards).toHaveCount(6);
    await expect(cards.last()).toHaveText("Foxtrot Pay");
    await expect(page.getByRole("link", { name: /^What do farmers market vendors use to take card payments at a self-serve stand\?$/ })).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectTapTargets(page);
  });

  test("audience filter is a plain link and works without JavaScript (criterion 5)", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto("/tools");
    await page.getByRole("link", { name: "Restaurants", exact: true }).click();
    await expect(page).toHaveURL(/\/tools\?for=restaurant$/);
    await expect(page.locator("section[aria-labelledby=all-tools] h3")).toHaveText(["Foxtrot Pay"]);
    await page.getByRole("link", { name: "All", exact: true }).click();
    await expect(page.locator("section[aria-labelledby=all-tools] h3")).toHaveCount(6);
    await context.close();
  });

  test("an unknown filter falls back to All", async ({ page }) => {
    await page.goto("/tools?for=dentist&cat=nope");
    await expect(page.locator("section[aria-labelledby=all-tools] h3")).toHaveCount(6);
  });

  test("entry page shows cost with source and date, owners, and Made by me (criterion 7)", async ({ page }) => {
    await page.goto("/tools/alpha-pay");
    await expect(page).toHaveTitle(/^Alpha Pay: cost, what owners say, free options/);
    await expect(page.getByRole("heading", { name: "What it costs" })).toBeVisible();
    await expect(page.getByText(/Checked Dec 1, 2026 on/)).toBeVisible();
    await expect(page.getByRole("link", { name: "their pricing page" })).toHaveAttribute("href", "https://example.com/pricing");
    await expect(page.getByRole("link", { name: "Forum, Nov 1, 2026" })).toHaveAttribute("href", "https://example.com/thread");
    await expect(page.getByText("Made by me")).toBeVisible();
    await expect(page.getByRole("link", { name: /Tell me and I'll fix it/ })).toHaveAttribute(
      "href",
      /issues\/new\?title=Correction%3A%20Alpha%20Pay$/,
    );
    await expect(page.getByText(/Price may be out of date/)).toHaveCount(0);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://labs.rutledgelogic.com/tools/alpha-pay");
    await expectNoSidewaysScroll(page);
    await expectTapTargets(page);
  });

  test("Ryan's tool shows on an entry that doesn't list it by hand", async ({ page }) => {
    await page.goto("/tools/bravo-pay");
    await expect(page.getByRole("link", { name: "Market Day" })).toBeVisible();
    await expect(page.getByText("Made by me")).toBeVisible();
  });

  test("old prices are flagged (criterion 4)", async ({ page }) => {
    await page.goto("/tools/foxtrot-pay");
    await expect(page.getByText("Price may be out of date (last checked Jan 15, 2025).")).toBeVisible();
  });

  test("question page answers from the data and carries FAQ JSON-LD (criteria 3, 6)", async ({ page }) => {
    await page.goto("/ask/take-payments-unattended--market-vendor");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "What do farmers market vendors use to take card payments at a self-serve stand?",
    );
    await expect(page.getByText(/^I've checked 5 tools/)).toBeVisible();
    const items = page.locator("section[aria-labelledby=compare] li");
    await expect(items).toHaveCount(5);
    await expect(items.first()).toContainText("Alpha Pay");
    const mine = page.locator("section[aria-labelledby=mine]");
    await expect(mine).toContainText("Made by me");
    await expect(mine.getByRole("link", { name: "Market Day" })).toHaveAttribute("href", "https://marketday.rutledgelogic.com");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity[0].name).toBe("What do farmers market vendors use to take card payments at a self-serve stand?");
    await expectNoSidewaysScroll(page);
    await expectTapTargets(page);
  });

  test("pages that don't meet the threshold don't exist (criterion 3)", async ({ page }) => {
    const res = await page.goto("/ask/take-card-payments--restaurant");
    expect(res?.status()).toBe(404);
    expect((await page.goto("/tools/not-a-tool"))?.status()).toBe(404);
  });

  test("sitemap lists tool and question pages (criterion 6)", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("https://labs.rutledgelogic.com/tools");
    expect(xml).toContain("https://labs.rutledgelogic.com/indiana-vendor-guide");
    expect(xml).toContain("https://labs.rutledgelogic.com/indiana-vendor-faq");
    expect(xml).toContain("https://labs.rutledgelogic.com/indiana-label-maker");
    expect(xml).toContain("https://labs.rutledgelogic.com/tools/alpha-pay");
    expect(xml).toContain("https://labs.rutledgelogic.com/ask/take-payments-unattended--market-vendor");
    expect(xml).not.toContain("take-card-payments--restaurant");
  });

  test("home links to the Tool Finder", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Open Tool Finder" }).click();
    await expect(page).toHaveURL(/\/tools$/);
  });
});
