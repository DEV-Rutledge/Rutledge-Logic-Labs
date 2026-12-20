import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const FULL = 3100; // five fixture products
const EMPTY = 3101; // no products
const fixture = (name: string) => path.join(__dirname, "tests", "fixtures", name);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${FULL}` },
  projects: [
    { name: "phone-390", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 } } },
    { name: "desktop-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  // Servers start in order: the first one builds, the second reuses that build.
  webServer: [
    {
      command: `npm run build && npm run start -- -p ${FULL}`,
      url: `http://localhost:${FULL}`,
      env: { CATALOG_FIXTURE: fixture("products.json"), DIRECTORY_FIXTURE: fixture("directory") },
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
    {
      command: `npm run start -- -p ${EMPTY}`,
      url: `http://localhost:${EMPTY}`,
      env: { CATALOG_FIXTURE: fixture("empty.json"), DIRECTORY_FIXTURE: fixture("directory") },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});

