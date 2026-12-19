import path from "node:path";
import { test } from "@playwright/test";

// Screenshots for the PR. Only runs with EVIDENCE=1:  EVIDENCE=1 npm run test:e2e -- evidence
const dir = path.join(__dirname, "..", "..", ".factory", "evidence", "screenshots");

const shots: [string, string][] = [
  ["home", "/"],
  ["home-filtered-plugin", "/?type=plugin"],
  ["product-with-download", "/p/patterns-plugin"],
  ["product-source-only", "/p/no-release-yet"],
  ["not-found", "/p/does-not-exist"],
  ["empty", "http://localhost:3101/"],
];

test.skip(!process.env.EVIDENCE, "evidence run only");

for (const [name, url] of shots) {
  test(`screenshot ${name}`, async ({ page }, info) => {
    await page.goto(url);
    await page.screenshot({
      path: path.join(dir, `${name}-${info.project.name === "phone-390" ? "390" : "1280"}.png`),
      fullPage: true,
    });
  });
}
