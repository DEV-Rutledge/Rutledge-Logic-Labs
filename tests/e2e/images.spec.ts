import { expect, test } from "@playwright/test";

// Screenshots come from each product repo through next/image. Only DEV-Rutledge's raw GitHub
// path may be proxied; anything else must be refused.
test("image optimizer refuses hosts and paths outside DEV-Rutledge", async ({ request }) => {
  const ask = (url: string) =>
    request.get(`/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`, {
      failOnStatusCode: false,
    });

  expect((await ask("https://evil.example/x.png")).status()).toBe(400);
  expect(
    (await ask("https://raw.githubusercontent.com/someone-else/repo/main/x.png")).status(),
  ).toBe(400);
});
