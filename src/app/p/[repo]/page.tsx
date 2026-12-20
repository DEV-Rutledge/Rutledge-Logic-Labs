import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  ProductActions,
  ProductImage,
  SoftLine,
  Stats,
  TypeBadge,
} from "@/components/product-parts";
import { getCatalog } from "@/services/catalog-source";
import type { Product } from "@/services/catalog";

async function findProduct(repo: string): Promise<Product | null> {
  try {
    return (await getCatalog()).find((p) => p.repo === repo) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps<"/p/[repo]">): Promise<Metadata> {
  const product = await findProduct((await params).repo);
  return product
    ? { title: `${product.name} · Rutledge Logic Labs`, description: product.pitch }
    : { title: "Not found · Rutledge Logic Labs" };
}

export default function ProductPage({ params }: PageProps<"/p/[repo]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <Link
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          href="/"
        >
          ← All tools
        </Link>
        <Product params={params} />
      </main>
      <SiteFooter />
    </>
  );
}

async function Product({ params }: { params: PageProps<"/p/[repo]">["params"] }) {
  const product = await findProduct((await params).repo);
  if (!product) notFound();

  return (
    <article className="mt-4 flex flex-col gap-5">
      <ProductImage product={product} priority />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold md:text-4xl">{product.name}</h1>
        <TypeBadge type={product.type} />
      </div>
      <p className="text-lg">{product.pitch}</p>
      {product.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-sm text-muted-foreground" aria-label="Tags">
          {product.tags.map((t) => (
            <li key={t}>#{t}</li>
          ))}
        </ul>
      )}
      <Stats product={product} />
      <ProductActions product={product} />
      <p>
        <a
          className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
          href={`${product.repoUrl}#readme`}
          rel="noopener noreferrer"
        >
          Read the README
        </a>
      </p>
      <SoftLine />
    </article>
  );
}
