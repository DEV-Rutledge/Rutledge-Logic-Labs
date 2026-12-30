import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getCatalog } from "@/services/catalog-source";
import { getDirectory, questions } from "@/services/directory";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = getDirectory();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/tools` },
    { url: `${SITE_URL}/ask` },
    { url: `${SITE_URL}/indiana-vendor-guide` },
    { url: `${SITE_URL}/indiana-vendor-faq` },
    { url: `${SITE_URL}/indiana-label-maker` },
    { url: `${SITE_URL}/privacy` },
    ...d.tools.map((t) => ({ url: `${SITE_URL}/tools/${t.slug}`, lastModified: t.updated_on })),
    ...questions(d).map((q) => ({ url: `${SITE_URL}/ask/${q.slug}` })),
  ];
  try {
    for (const p of await getCatalog()) entries.push({ url: `${SITE_URL}/p/${p.repo}` });
  } catch {
    // GitHub down: the sitemap still lists the directory.
  }
  return entries;
}
