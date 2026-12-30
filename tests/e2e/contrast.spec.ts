import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

// Measures the real rendered colors of every visible piece of text and checks WCAG AA
// (4.5:1, or 3:1 for large text). Colors are normalized through a canvas so any CSS color
// syntax (hex, rgb, color-mix, oklch) is read as plain sRGB.

type Row = { page: string; text: string; fg: string; bg: string; ratio: number; need: number };

async function measure(page: Page): Promise<Omit<Row, "page">[]> {
  return page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (css: string): [number, number, number, number] => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const hex = (c: number[]) => "#" + c.slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("");

    const backdrop = (el: Element): number[] | "image" => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.backgroundImage !== "none") return "image";
        const c = rgba(cs.backgroundColor);
        if (c[3] > 0.99) return c;
      }
      return [255, 255, 255, 1];
    };

    const out: { text: string; fg: string; bg: string; ratio: number; need: number }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.textContent?.trim();
      const el = n.parentElement;
      if (!text || !el || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || el.getClientRects().length === 0) continue;
      const bg = backdrop(el);
      if (bg === "image") continue; // text is never placed on the gradient (brand rule)
      const fgc = rgba(cs.color);
      const l1 = lum(fgc);
      const l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const size = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold);
      out.push({
        text: text.slice(0, 40),
        fg: hex(fgc),
        bg: hex(bg),
        ratio: Math.round(ratio * 100) / 100,
        need: large ? 3 : 4.5,
      });
    }
    return out;
  });
}

const pages: [string, string][] = [
  ["home", "/"],
  ["home filtered", "/?type=plugin"],
  ["product", "/p/patterns-plugin"],
  ["empty", "http://localhost:3101/"],
  ["not found", "/p/nope"],
  ["tool finder", "/tools"],
  ["tool page", "/tools/alpha-pay"],
  ["stale tool page", "/tools/foxtrot-pay"],
  ["question page", "/ask/take-payments-unattended--market-vendor"],
  ["vendor guide", "/indiana-vendor-guide"],
  ["vendor faq", "/indiana-vendor-faq"],
  ["privacy", "/privacy"],
  ["label maker", "/indiana-label-maker"],
];

test("all text meets WCAG AA contrast (criterion 13)", async ({ page }, info) => {
  const all: Row[] = [];
  for (const [name, url] of pages) {
    await page.goto(url);
    for (const r of await measure(page)) all.push({ page: name, ...r });
  }
  expect(all.length).toBeGreaterThan(20);

  const failures = all.filter((r) => r.ratio < r.need);
  expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);

  if (process.env.EVIDENCE && info.project.name === "desktop-1280") {
    // One line per distinct color pair, with the lowest ratio seen.
    const pairs = new Map<string, Row & { count: number }>();
    for (const r of all) {
      const k = `${r.fg}|${r.bg}|${r.need}`;
      const prev = pairs.get(k);
      pairs.set(k, { ...r, count: (prev?.count ?? 0) + 1 });
    }
    const rows = [...pairs.values()].sort((a, b) => a.ratio - b.ratio);
    const md = [
      "# Contrast report (measured in the browser)",
      "",
      `${all.length} text runs across ${pages.length} pages. Lowest ratio first. Need 4.5, or 3 for large text.`,
      "",
      "| Text color | Background | Ratio | Needs | Runs | Example |",
      "|---|---|---|---|---|---|",
      ...rows.map((r) => `| ${r.fg} | ${r.bg} | ${r.ratio} | ${r.need} | ${r.count} | ${r.text.replace(/\|/g, "/")} |`),
      "",
      "Result: every text run passes.",
    ].join("\n");
    const dir = path.join(__dirname, "..", "..", ".factory", "evidence");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "contrast-report.md"), md + "\n");
  }
});
