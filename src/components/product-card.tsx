import Link from "next/link";
import { ProductActions, ProductImage, Stats, TypeBadge } from "@/components/product-parts";
import type { Product } from "@/services/catalog";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground">
      <ProductImage product={product} />
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold">
            <Link
              href={`/p/${product.repo}`}
              className="underline-offset-4 hover:underline focus-visible:underline"
            >
              {product.name}
            </Link>
          </h3>
          <TypeBadge type={product.type} />
        </div>
        <p>{product.pitch}</p>
        {product.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2 text-sm text-muted-foreground" aria-label="Tags">
            {product.tags.map((t) => (
              <li key={t}>#{t}</li>
            ))}
          </ul>
        )}
        <Stats product={product} />
      </div>
      <ProductActions product={product} />
    </article>
  );
}
