import { expect, test, type Page } from "@playwright/test";

const EMPTY_URL = "http://localhost:3101";

function watch(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("catalog home", () => {
  test("shows Top 3, then the grid newest Release first (criteria 1, 17)", async ({ page }) => {
    const errors = watch(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Top 3 all time" })).toBeVisible();

    const top = page.locator("section[aria-labelledby=top3] h3");
    await expect(top).toHaveText(["Factory Starter Kit", "Patterns Plugin", "Lead Tracker"]);

    const grid = page.locator("section[aria-labelledby=all] h3");
    await expect(grid).toHaveText([
      "Lead Tracker",
      "Factory Starter Kit",
      "Order Board Widget",
      "Patterns Plugin",
      "No Release Yet",
    ]);
    await expectNoSidewaysScroll(page);
    expect(errors).toEqual([]);
  });

  test("Download only where there is a release asset; View source always (criteria 6, 7)", async ({
    page,
  }) => {
    await page.goto("/");
    const kit = page.locator("section[aria-labelledby=all] article", {
      hasText: "Factory Starter Kit",
    });
    await expect(kit.getByRole("link", { name: "Download" })).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/DEV-Rutledge\/factory-starter-kit\/releases\/download\//,
    );
    await expect(kit.getByRole("link", { name: "View source" })).toHaveAttribute(
      "href",
      "https://github.com/DEV-Rutledge/factory-starter-kit",
    );

    const sourceOnly = page.locator("section[aria-labelledby=all] article", {
      hasText: "No Release Yet",
    });
    await expect(sourceOnly.getByRole("link", { name: "Download" })).toHaveCount(0);
    await expect(sourceOnly.getByRole("link", { name: "View source" })).toBeVisible();
  });

  test("Open app leads when a tool is hosted", async ({ page }) => {
    await page.goto("/");
    const hosted = page.locator("section[aria-labelledby=all] article", {
      hasText: "Lead Tracker",
    });
    await expect(hosted.getByRole("link", { name: "Open app" })).toHaveAttribute(
      "href",
      "https://leads.rutledgelogic.com",
    );
    const kit = page.locator("section[aria-labelledby=all] article", {
      hasText: "Factory Starter Kit",
    });
    await expect(kit.getByRole("link", { name: "Open app" })).toHaveCount(0);
  });

  test("tap targets are at least 44px", async ({ page }) => {
    await page.goto("/");
    const targets = page.locator("main a[href], nav[aria-label='Filter by type'] a");
    const heights = await targets.evaluateAll((els) =>
      els
        .filter((el) => el.closest("h3") === null && getComputedStyle(el).display !== "inline")
        .map((el) => el.getBoundingClientRect().height),
    );
    expect(heights.length).toBeGreaterThan(0);
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(43.5);
  });

  test("pitch HTML is shown as text and nothing runs (criterion 5)", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByText("<script>window.__xss = true</script>", { exact: false }).first(),
    ).toBeVisible();
    expect(
      await page.evaluate(() => (window as unknown as { __xss?: boolean }).__xss),
    ).toBeUndefined();
  });

  test("type filter is a plain link and works without JavaScript (criterion 8)", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("link", { name: "Plugin", exact: true }).click();
    await expect(page).toHaveURL(/\/\?type=plugin$/);
    await expect(page.locator("section[aria-labelledby=all] h3")).toHaveText(["Patterns Plugin"]);
    await expect(page.getByRole("heading", { name: "Top 3 all time" })).toHaveCount(0);
    await page.getByRole("link", { name: "All", exact: true }).click();
    await expect(page.locator("section[aria-labelledby=all] h3")).toHaveCount(5);
    await context.close();
  });

  test("an unknown type falls back to All", async ({ page }) => {
    await page.goto("/?type=bogus");
    await expect(page.locator("section[aria-labelledby=all] h3")).toHaveCount(5);
  });

  test("hides stats at zero and shows real numbers otherwise", async ({ page }) => {
    await page.goto("/");
    const widget = page.locator("section[aria-labelledby=all] article", {
      hasText: "Order Board Widget",
    });
    await expect(widget.getByLabel("15 downloads")).toBeVisible();
    await expect(widget.getByLabel(/stars on GitHub/)).toHaveCount(0);
    const none = page.locator("section[aria-labelledby=all] article", {
      hasText: "No Release Yet",
    });
    await expect(none.getByRole("list", { name: /./ }).filter({ hasText: /\d/ })).toHaveCount(0);
  });

  test("has the soft Rutledge Logic line and Follow along links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Talk to Ryan" })).toHaveAttribute(
      "href",
      "https://rutledgelogic.com",
    );
    await expect(
      page.getByRole("list", { name: "Follow along" }).getByRole("link", { name: "GitHub" }),
    ).toBeVisible();
  });
});

test.describe("product page", () => {
  test("shows the product with its buttons", async ({ page }) => {
    const errors = watch(page);
    await page.goto("/p/patterns-plugin");
    await expect(page.getByRole("heading", { level: 1, name: "Patterns Plugin" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View source" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Read the README" })).toHaveAttribute(
      "href",
      /#readme$/,
    );
    await expectNoSidewaysScroll(page);
    expect(errors).toEqual([]);
  });

  test("unknown product shows the not-found page", async ({ page }) => {
    const res = await page.goto("/p/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /couldn.t find that one/ })).toBeVisible();
  });
});

test.describe("empty catalog (criterion 14)", () => {
  test("shows the first-tools message and Follow along links, not an empty grid", async ({
    page,
  }) => {
    const errors = watch(page);
    await page.goto(EMPTY_URL + "/");
    await expect(
      page.getByRole("heading", { name: "The first tools are on the way" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "GitHub" }).first()).toBeVisible();
    await expect(page.locator("article")).toHaveCount(0);
    await expectNoSidewaysScroll(page);
    expect(errors).toEqual([]);
  });
});
