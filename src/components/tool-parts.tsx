import Link from "next/link";
import { AUDIENCE_LABELS, CATEGORY_LABELS, type ToolEntry } from "@/lib/directory-schema";
import { cn } from "@/lib/utils";
import { isStale } from "@/lib/directory-stale";

export function formatDay(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function priceLine(t: ToolEntry): string {
  const from = t.pricing.from_usd_month;
  if (t.pricing.free_plan) return from ? `No monthly fee · paid plans from $${from}/mo` : "No monthly fee";
  return from ? `From $${from}/mo` : "See pricing";
}

export function Chip({
  children,
  tone = "muted",
}: {
  children: React.ReactNode;
  tone?: "muted" | "mint" | "lavender";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium text-foreground",
        tone === "mint" && "bg-prism-mint/40",
        tone === "lavender" && "bg-lavender",
        tone === "muted" && "bg-muted",
      )}
    >
      {children}
    </span>
  );
}

export function MadeByMe() {
  return <Chip tone="lavender">Made by me</Chip>;
}

export function StaleNote({ tool }: { tool: ToolEntry }) {
  if (!isStale(tool)) return null;
  return (
    <p className="text-sm font-medium text-[#8a1c14]">
      Price may be out of date (last checked {formatDay(tool.pricing.checked_on)}).
    </p>
  );
}

export function ToolCard({ tool }: { tool: ToolEntry }) {
  const hasFree = tool.pricing.free_plan || tool.free_options.length > 0;
  return (
    <article className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground">
      <p className="text-sm text-muted-foreground">{CATEGORY_LABELS[tool.category]}</p>
      <h3 className="text-xl font-semibold">
        <Link
          href={`/tools/${tool.slug}`}
          className="underline-offset-4 hover:underline focus-visible:underline"
        >
          {tool.name}
        </Link>
      </h3>
      <p>{tool.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Chip>{priceLine(tool)}</Chip>
        {hasFree && <Chip tone="mint">Free option</Chip>}
      </div>
      <p className="text-sm text-muted-foreground">
        For {tool.audiences.map((a) => AUDIENCE_LABELS[a].plural).join(", ")}
      </p>
      <StaleNote tool={tool} />
    </article>
  );
}

const chipLink = (selected: boolean) =>
  cn(
    "inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium",
    selected ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
  );

/** Plain links, so filtering works without JavaScript. */
export function FilterLinks<T extends string>({
  label,
  param,
  options,
  active,
  base,
}: {
  label: string;
  param: string;
  options: { value: T; label: string }[];
  active: T | null;
  base: Record<string, string | null>;
}) {
  const href = (value: T | null) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...base, [param]: value })) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/tools?${s}` : "/tools";
  };
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      <Link
        href={href(null)}
        className={chipLink(active === null)}
        aria-current={active === null ? "page" : undefined}
      >
        All
      </Link>
      {options.map((o) => (
        <Link
          key={o.value}
          href={href(o.value)}
          className={chipLink(active === o.value)}
          aria-current={active === o.value ? "page" : undefined}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}

/** JSON-LD with `<` escaped, so entry text can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
