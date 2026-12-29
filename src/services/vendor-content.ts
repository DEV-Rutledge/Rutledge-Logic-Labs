import { readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { FAQ_PATH, GUIDE_PATH } from "@/lib/vendor";

const ROOT = path.join(process.cwd(), "content", "vendor");

export interface FaqItem {
  id: string;
  question: string;
  answerHtml: string;
  answerText: string;
  sourcesHtml: string;
  lastChecked: string;
  guideHref: string;
  guideLabel: string;
}

function rewriteHref(href: string, from: "guide" | "faq"): string {
  if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) return href;
  if (href.startsWith("#")) return `${GUIDE_PATH}${href}`;
  if (href.includes("vendor-guide.md")) {
    const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
    return `${GUIDE_PATH}${hash}`;
  }
  if (href.includes("vendor-faq.md")) {
    const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
    return `${FAQ_PATH}${hash}`;
  }
  if (from === "faq" && href.startsWith("./")) return rewriteHref(href.slice(2), from);
  return href;
}

function renderMarkdown(md: string, from: "guide" | "faq"): string {
  const renderer = new marked.Renderer();
  const originalLink = renderer.link.bind(renderer);
  renderer.link = (token) => {
    const next = rewriteHref(token.href ?? "", from);
    const html = originalLink({ ...token, href: next });
    if (next.startsWith("http")) {
      return html.replace("<a ", '<a rel="noopener noreferrer" ');
    }
    return html;
  };
  renderer.table = (token) => {
    const header = token.header
      .map((cell) => `<th scope="col">${marked.parseInline(cell.text)}</th>`)
      .join("");
    const body = token.rows
      .map((row) => `<tr>${row.map((cell) => `<td>${marked.parseInline(cell.text)}</td>`).join("")}</tr>`)
      .join("");
    return `<div class="guide-table"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
  };
  return marked.parse(md, { renderer, gfm: true, async: false }) as string;
}

export function loadGuideHtml(): string {
  const md = readFileSync(path.join(ROOT, "vendor-guide.md"), "utf8");
  // The page already has an h1. Keep the guide title as a heading in the article, one level down.
  const html = renderMarkdown(md, "guide");
  return html.replace("<h1>", "<h2>").replace("</h1>", "</h2>");
}

export function loadFaqMarkdown(): string {
  return readFileSync(path.join(ROOT, "vendor-faq.md"), "utf8");
}

export function loadFaqIntroHtml(): string {
  const md = loadFaqMarkdown();
  const intro = md.split(/<a id="faq-/)[0] ?? md;
  const html = renderMarkdown(intro, "faq");
  return html.replace("<h1>", "<h2>").replace("</h1>", "</h2>");
}

export function loadFaqs(): FaqItem[] {
  const md = loadFaqMarkdown();
  const chunks = md.split(/<a id="(faq-[^"]+)"><\/a>/);
  const items: FaqItem[] = [];
  for (let i = 1; i < chunks.length; i += 2) {
    const id = chunks[i]!;
    const body = chunks[i + 1] ?? "";
    const question = body.match(/^##\s+(.+)$/m)?.[1]?.trim() ?? id;
    const guide = body.match(/Guide:\s+\[([^\]]+)\]\(#([^)]+)\)/);
    const lastChecked = body.match(/Last checked:\s+(\d{4}-\d{2}-\d{2})/)?.[1] ?? "2026-12-28";
    const withoutHeading = body.replace(/^##\s+.+$/m, "").trim();
    const guideLine = withoutHeading.replace(/\nGuide:.*$/m, "").trim();
    items.push({
      id,
      question,
      answerHtml: renderMarkdown(guideLine, "faq"),
      answerText: guideLine.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim(),
      sourcesHtml: "",
      lastChecked,
      guideHref: `${GUIDE_PATH}#${guide?.[2] ?? "getting-started"}`,
      guideLabel: guide?.[1] ?? "Vendor guide",
    });
  }
  return items;
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answerText },
    })),
  };
}
