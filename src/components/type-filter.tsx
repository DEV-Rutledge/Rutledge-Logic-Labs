import Link from "next/link";
import { cn } from "@/lib/utils";
import { TYPE_LABELS } from "@/lib/site";
import type { ProductType } from "@/lib/manifest";

/** Plain links (/?type=app), so filtering works without JavaScript. */
export function TypeFilter({
  types,
  active,
}: {
  types: ProductType[];
  active: ProductType | null;
}) {
  const chip = (selected: boolean) =>
    cn(
      "inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium",
      selected ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
    );
  return (
    <nav aria-label="Filter by type" className="flex flex-wrap gap-2">
      <Link
        href="/"
        className={chip(active === null)}
        aria-current={active === null ? "page" : undefined}
      >
        All
      </Link>
      {types.map((t) => (
        <Link
          key={t}
          href={`/?type=${t}`}
          className={chip(active === t)}
          aria-current={active === t ? "page" : undefined}
        >
          {TYPE_LABELS[t]}
        </Link>
      ))}
    </nav>
  );
}
