import { describe, expect, it } from "vitest";
import { GUIDE_ANCHORS } from "@/lib/vendor";
import { loadFaqs, loadGuideHtml } from "@/services/vendor-content";

describe("vendor guide content", () => {
  it("keeps every required section anchor", () => {
    const html = loadGuideHtml();
    for (const id of GUIDE_ANCHORS) {
      expect(html, `missing anchor ${id}`).toContain(`id="${id}"`);
    }
  });

  it("keeps last-checked dates and official source links", () => {
    const html = loadGuideHtml();
    expect(html).toContain("Last checked: 2026-12-28");
    expect(html).toContain("https://iga.in.gov/ic/2026/Title_16/Article_42/Chapter_5.3.pdf");
    expect(html).toContain("https://iga.in.gov/ic/2026/Title_16/Article_42/Chapter_5.4.pdf");
    expect(html).toContain("Conflict:");
  });
});

describe("vendor FAQs", () => {
  it("loads 25 FAQs with sources, dates, and guide anchors", () => {
    const faqs = loadFaqs();
    expect(faqs).toHaveLength(25);
    for (const faq of faqs) {
      expect(faq.question.length).toBeGreaterThan(5);
      expect(faq.lastChecked).toBe("2026-12-28");
      expect(faq.guideHref).toMatch(/^\/indiana-vendor-guide#/);
      expect(faq.answerHtml).toContain("Last checked: 2026-12-28");
    }
  });
});
