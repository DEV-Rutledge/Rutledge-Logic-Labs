import Image from "next/image";
import { Download, ExternalLink, Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RUTLEDGE_URL, TYPE_LABELS } from "@/lib/site";
import type { Product } from "@/services/catalog";

export function TypeBadge({ type }: { type: Product["type"] }) {
  return (
    <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
      {TYPE_LABELS[type]}
    </span>
  );
}

/** Real GitHub numbers only. Each one is hidden at zero. */
export function Stats({ product }: { product: Product }) {
  if (product.stars === 0 && product.totalDownloads === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {product.stars > 0 && (
        <li className="flex items-center gap-1" aria-label={`${product.stars} stars on GitHub`}>
          <Star className="size-4" aria-hidden /> {product.stars.toLocaleString("en-US")}
        </li>
      )}
      {product.totalDownloads > 0 && (
        <li className="flex items-center gap-1" aria-label={`${product.totalDownloads} downloads`}>
          <Download className="size-4" aria-hidden />{" "}
          {product.totalDownloads.toLocaleString("en-US")}
        </li>
      )}
    </ul>
  );
}

export function ProductImage({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted">
      {product.screenshotUrl ? (
        <Image
          src={product.screenshotUrl}
          alt={`Screenshot of ${product.name}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
          priority={priority}
        />
      ) : (
        <div
          role="img"
          aria-label={`${product.name} has no screenshot yet`}
          className="size-full bg-charcoal"
        >
          <div className="prism-rule absolute inset-x-0 top-1/2" />
        </div>
      )}
    </div>
  );
}

/**
 * Open app when the tool is hosted (it leads, since phones can't use a zip). Download only when
 * the latest Release has the asset. View source is always there.
 */
export function ProductActions({ product }: { product: Product }) {
  return (
    <div className="flex flex-wrap gap-3">
      {product.appUrl && (
        <a
          href={product.appUrl}
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "default" }))}
        >
          <ExternalLink aria-hidden /> Open app
        </a>
      )}
      {product.downloadUrl && (
        <a
          href={product.downloadUrl}
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: product.appUrl ? "outline" : "default" }))}
        >
          <Download aria-hidden /> Download
        </a>
      )}
      <a
        href={product.repoUrl}
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        View source
      </a>
    </div>
  );
}

export function SoftLine() {
  return (
    <p className="text-sm text-muted-foreground">
      Want this set up for your business? I build these for local shops and farms.{" "}
      <a className="font-medium text-primary underline underline-offset-4" href={RUTLEDGE_URL}>
        Talk to Ryan
      </a>
    </p>
  );
}
