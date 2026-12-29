import Link from "next/link";
import { FollowLinks, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ProductCard } from "@/components/product-card";
import { SoftLine } from "@/components/product-parts";
import { TypeFilter } from "@/components/type-filter";
import { PRODUCT_TYPES, type ProductType } from "@/lib/manifest";
import { getCatalog } from "@/services/catalog-source";
import { topThree, type Product } from "@/services/catalog";

function parseType(value: string | string[] | undefined): ProductType | null {
  const v = Array.isArray(value) ? value[0] : value;
  return PRODUCT_TYPES.find((t) => t === v) ?? null; // unknown values fall back to All
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Free tools I built, in the open.</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          I&apos;m Ryan. I build software for small businesses, and sometimes the tools I make along
          the way are worth giving away. Download them, read the code, use them however you like.
        </p>
      </SiteHeader>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">
        <aside className="mb-10 rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Need a tool someone else already uses?</h2>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Tool Finder lists software for different kinds of small businesses, with a free option
            when I have one.
          </p>
          <p className="mt-3">
            <Link
              href="/tools"
              className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
            >
              Open Tool Finder
            </Link>
          </p>
        </aside>
        <Catalog searchParams={searchParams} />
      </main>
      <SiteFooter />
    </>
  );
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const active = parseType((await searchParams).type);

  let products: Product[];
  try {
    products = await getCatalog();
  } catch (e) {
    console.error(`catalog: unavailable: ${(e as Error).message}`);
    return (
      <section aria-labelledby="down">
        <h2 id="down" className="text-2xl font-semibold">
          The catalog is taking a break
        </h2>
        <p className="mt-2 max-w-prose">
          I can&apos;t reach GitHub right now. Try again in a few minutes, or{" "}
          <a className="font-medium text-primary underline underline-offset-4" href="https://github.com/DEV-Rutledge">
            browse the source on GitHub
          </a>
          .
        </p>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section aria-labelledby="soon">
        <h2 id="soon" className="text-2xl font-semibold">
          The first tools are on the way
        </h2>
        <p className="mt-2 max-w-prose">Follow along and you&apos;ll see them here first.</p>
        <div className="mt-4 text-primary">
          <FollowLinks />
        </div>
      </section>
    );
  }

  const types = PRODUCT_TYPES.filter((t) => products.some((p) => p.type === t));
  const shown = active ? products.filter((p) => p.type === active) : products;
  const top = active ? [] : topThree(products); // Top 3 ranks everything, so it hides under a filter

  return (
    <div className="flex flex-col gap-10">
      {top.length > 0 && (
        <section aria-labelledby="top3">
          <h2 id="top3" className="text-2xl font-semibold">
            Top 3 all time
          </h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {top.map((p) => (
              <ProductCard key={p.repo} product={p} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="all">
        <div className="flex flex-col gap-4">
          <h2 id="all" className="text-2xl font-semibold">
            {top.length > 0 ? "Everything, newest first" : "Newest first"}
          </h2>
          {types.length > 1 && <TypeFilter types={types} active={active} />}
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ProductCard key={p.repo} product={p} />
          ))}
        </div>
      </section>

      <SoftLine />
    </div>
  );
}
