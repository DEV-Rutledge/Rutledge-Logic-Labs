"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toolsFor } from "@/lib/free-tools";
import { GUIDE_PATH } from "@/lib/vendor";
import { FLAGS, LABELS } from "@/services/checker/data";
import { evaluateChecker } from "@/services/checker/evaluate";
import { answersComplete, pruneAnswers, visibleQuestionIds } from "@/services/checker/questions";
import {
  EMPTY_ANSWERS,
  type CheckerAnswers,
  type CheckerReport,
  type Product,
  type ResultCard,
} from "@/services/checker/types";
import { LeadForm } from "./lead-form";

const PRODUCT_OPTIONS: { value: Product; label: string }[] = [
  { value: "produce", label: "Whole, uncut fruits or vegetables" },
  { value: "shelf", label: "Breads, baked goods, candy, honey, jams, or other shelf-stable foods" },
  { value: "prepared", label: "Prepared meals, sandwiches, deli items, cut produce, or refrigerated foods" },
  { value: "meat", label: "Beef, pork, lamb, goat, or bison meat" },
  { value: "live", label: "Live animals or shares of a live animal" },
  { value: "poultry", label: "Poultry (chicken, turkey, duck, quail)" },
  { value: "rabbit", label: "Rabbit meat" },
  { value: "eggs", label: "Chicken eggs" },
  { value: "other_eggs", label: "Duck, quail, or other non-chicken eggs" },
  { value: "dairy", label: "Milk, cheese, ice cream, or other dairy" },
  { value: "pet", label: "Pet food or pet treats" },
  { value: "nonfood", label: "Crafts, candles, flowers, or other non-food items" },
  { value: "unknown", label: "Another food, or I'm not sure" },
];

function toggle<T>(list: T[], value: T, exclusive?: T): T[] {
  if (exclusive && value === exclusive) return list.includes(value) ? [] : [exclusive];
  const withoutExclusive = exclusive ? list.filter((x) => x !== exclusive) : list;
  return withoutExclusive.includes(value)
    ? withoutExclusive.filter((x) => x !== value)
    : [...withoutExclusive, value];
}

function Choice({
  legend,
  hint,
  children,
}: {
  legend: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-xl border border-border bg-card p-4">
      <legend className="px-1 text-base font-semibold">{legend}</legend>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-3 flex flex-col gap-2">{children}</div>
    </fieldset>
  );
}

function Radio({
  name,
  value,
  checked,
  onChange,
  label,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  const id = `${name}-${value}`;
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3">
      <input
        id={id}
        className="mt-1 size-5"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <span>{label}</span>
    </label>
  );
}

function Check({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3">
      <input id={id} className="mt-1 size-5" type="checkbox" checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

function ResultView({ card }: { card: ResultCard }) {
  const tools = toolsFor(card.tools);
  return (
    <article className="rounded-xl border border-border bg-card p-5" aria-labelledby={`${card.id}-h`}>
      <p className="text-sm font-medium text-muted-foreground">{card.productLabel}</p>
      <h3 id={`${card.id}-h`} className="mt-1 text-xl font-semibold">
        {card.heading}
      </h3>
      <p className="mt-2">{card.body}</p>
      {card.venues.length > 0 && (
        <p className="mt-2 text-sm text-muted-foreground">Where: {card.venues.join(", ")}</p>
      )}
      {card.requirements.length > 0 && (
        <div className="mt-4">
          <h4 className="font-semibold">Licenses, permits, certificates, and labels</h4>
          <ul className="mt-2 list-disc pl-5">
            {card.requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {card.labels.map((id) => {
        const label = LABELS[id];
        return (
          <div key={id} className="mt-4 rounded-lg bg-muted p-3">
            <p className="font-semibold">
              Label {id}: {label.use}
            </p>
            <p className="mt-1 text-sm">{label.contents}</p>
            {label.statements.map((s) => (
              <p key={s} className="mt-2 text-[10pt] font-medium">
                {s}
              </p>
            ))}
          </div>
        );
      })}
      {card.notices.map((n) => (
        <p key={n} className="mt-3 text-sm">
          {n}
        </p>
      ))}
      {card.flags.length > 0 && (
        <div className="mt-4 rounded-lg border border-border p-3">
          <h4 className="font-semibold">Please confirm this before you sell.</h4>
          <ul className="mt-2 flex flex-col gap-3">
            {card.flags.map((id) => (
              <li key={id}>
                <p>{FLAGS[id].copy}</p>
                <p className="mt-1 text-sm text-muted-foreground">Ask: {FLAGS[id].sendTo}</p>
                <ul className="mt-1 text-sm">
                  {FLAGS[id].sources.map((s) => (
                    <li key={s.href}>
                      <a className="text-primary underline underline-offset-4" href={s.href} rel="noopener noreferrer">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-sm">
        Last checked: {card.lastChecked}. Sources:{" "}
        {card.sources.map((s, i) => (
          <span key={s.href}>
            {i > 0 ? ", " : ""}
            <a className="text-primary underline underline-offset-4" href={s.href} rel="noopener noreferrer">
              {s.label}
            </a>
          </span>
        ))}
      </p>
      {card.guide.length > 0 && (
        <p className="mt-2 text-sm">
          Guide:{" "}
          {card.guide.map((g, i) => (
            <span key={g.anchor}>
              {i > 0 ? ", " : ""}
              <Link className="text-primary underline underline-offset-4" href={`${GUIDE_PATH}#${g.anchor}`}>
                {g.label}
              </Link>
            </span>
          ))}
        </p>
      )}
      {tools.length > 0 && (
        <div className="mt-4">
          <h4 className="font-semibold">Free tools that may fit</h4>
          <ul className="mt-2 flex flex-col gap-1">
            {tools.map((t) => (
              <li key={t.id}>
                <a className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href={t.url}>
                  {t.name}
                </a>
                <span className="text-sm text-muted-foreground"> — {t.intent}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {card.catalogTools.length > 0 && (
        <div className="mt-3">
          <h4 className="font-semibold">Related Tool Finder entries</h4>
          <ul className="mt-2 flex flex-col gap-1">
            {card.catalogTools.map((t) => (
              <li key={t.href}>
                <Link className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href={t.href}>
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export function QualifyChecker({
  catalog,
  leadsAvailable,
  onReport,
}: {
  catalog: { name: string; slug: string; jobs: string[]; summary: string }[];
  leadsAvailable: boolean;
  onReport?: (report: CheckerReport | null) => void;
}) {
  const [answers, setAnswers] = useState<CheckerAnswers>(EMPTY_ANSWERS);
  const [showResults, setShowResults] = useState(false);

  const visible = useMemo(() => new Set(visibleQuestionIds(answers)), [answers]);
  const report = useMemo(() => {
    if (!showResults || !answersComplete(answers)) return null;
    const raw = evaluateChecker(answers);
    const tools = catalog.map((t) => ({
      name: t.name,
      slug: t.slug,
      website: "https://example.com",
      category: "payments-pos" as const,
      audiences: ["farm" as const],
      jobs: t.jobs,
      summary: t.summary,
      pricing: {
        summary: "n/a",
        from_usd_month: null,
        free_plan: true,
        source_url: "https://example.com",
        checked_on: "2026-12-20",
      },
      owners_say: [],
      free_options: [],
      updated_on: "2026-12-20",
    }));
    const attach = (card: ResultCard): ResultCard => ({
      ...card,
      catalogTools:
        card.tools.length === 0
          ? []
          : tools
              .filter((t) => {
                if (card.tools.includes("HS") && t.jobs.includes("take-payments-unattended")) return true;
                if (card.tools.includes("MD") && t.jobs.includes("track-sales")) return true;
                return false;
              })
              .slice(0, 4)
              .map((t) => ({ name: t.name, href: `/tools/${t.slug}`, note: t.summary })),
    });
    return {
      ...raw,
      cards: raw.cards.map(attach),
      tax: raw.tax ? attach(raw.tax) : null,
    };
  }, [answers, catalog, showResults]);

  useEffect(() => {
    onReport?.(report);
  }, [report, onReport]);

  function update(patch: Partial<CheckerAnswers>) {
    setShowResults(false);
    setAnswers((prev) => pruneAnswers({ ...prev, ...patch }));
  }

  return (
    <section id="checker" aria-labelledby="checker-heading" className="scroll-mt-6">
      <h2 id="checker-heading" className="text-2xl font-semibold">
        Do I qualify?
      </h2>
      <p className="mt-2 max-w-prose">
        Answer a few questions about what you sell in Indiana. You&apos;ll see a starting point for each
        product, with official sources. You can read every result without giving an email.
      </p>
      <p className="mt-3 rounded-lg border border-border bg-card px-4 py-3 text-sm" role="note">
        This is general information, not legal advice; confirm with your county health department.
      </p>

      <form
        className="mt-6 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (answersComplete(answers)) setShowResults(true);
        }}
      >
        {visible.has("Q1") && (
          <Choice legend="Where is your farm, home, or production located?">
            <Radio name="q1" value="in" checked={answers.q1 === "in"} onChange={() => update({ q1: "in" })} label="Indiana" />
            <Radio
              name="q1"
              value="out"
              checked={answers.q1 === "out"}
              onChange={() => update({ q1: "out" })}
              label="Outside Indiana"
            />
          </Choice>
        )}

        {visible.has("Q2") && (
          <Choice legend="What do you plan to sell?">
            {PRODUCT_OPTIONS.map((o) => (
              <Check
                key={o.value}
                id={`q2-${o.value}`}
                checked={answers.q2.includes(o.value)}
                onChange={() => update({ q2: toggle(answers.q2, o.value) })}
                label={o.label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q3") && (
          <Choice legend="Who will buy from you?">
            <Check
              id="q3-consumer"
              checked={answers.q3.includes("consumer")}
              onChange={() => update({ q3: toggle(answers.q3, "consumer") })}
              label="People buying for themselves (end consumers)"
            />
            <Check
              id="q3-business"
              checked={answers.q3.includes("business")}
              onChange={() => update({ q3: toggle(answers.q3, "business") })}
              label="Stores, restaurants, wholesalers, or others who will resell or serve it"
            />
          </Choice>
        )}

        {visible.has("Q4") && (
          <Choice
            legend="Where do you plan to sell?"
            hint="If you plan only to ship or deliver, also choose how customers place their order, such as online."
          >
            {(
              [
                ["property", "On my own property or farm, including a stand there"],
                ["market", "Farmers market"],
                ["roadside", "Roadside stand not on my property"],
                ["event", "Festival, fair, or other event that isn't a farmers market"],
                ["online", "Online"],
                ["other", "Another business or another location"],
              ] as const
            ).map(([value, label]) => (
              <Check
                key={value}
                id={`q4-${value}`}
                checked={answers.q4.includes(value)}
                onChange={() => update({ q4: toggle(answers.q4, value) })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q5") && (
          <Choice
            legend="How will customers get their order?"
            hint="Select every method you'll use. Your answer applies to all the products you selected."
          >
            {(
              [
                ["handoff", "I hand it to the customer in person"],
                ["deliver_in", "I ship or deliver within Indiana"],
                ["deliver_out", "I ship or deliver outside Indiana"],
              ] as const
            ).map(([value, label]) => (
              <Check
                key={value}
                id={`q5-${value}`}
                checked={answers.q5.includes(value)}
                onChange={() => update({ q5: toggle(answers.q5, value) })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q12-poultry") && (
          <Choice
            legend="How will the poultry be processed?"
            hint="If you use both methods, run the checker once for each."
          >
            <Radio
              name="q12p"
              value="inspected"
              checked={answers.q12Poultry === "inspected"}
              onChange={() => update({ q12Poultry: "inspected" })}
              label="Under USDA FSIS or Indiana BOAH inspection"
            />
            <Radio
              name="q12p"
              value="custom"
              checked={answers.q12Poultry === "custom"}
              onChange={() => update({ q12Poultry: "custom" })}
              label="Without inspection (including poultry I process myself or have custom processed)"
            />
            <Radio
              name="q12p"
              value="unsure"
              checked={answers.q12Poultry === "unsure"}
              onChange={() => update({ q12Poultry: "unsure" })}
              label="Not sure"
            />
          </Choice>
        )}

        {visible.has("Q6") && (
          <Choice legend="Where will you make, grow, or raise these products?">
            {(
              [
                ["home", "My primary residence, or a permanent structure on the same property"],
                ["ag", "Agricultural property I own or lease that isn't my primary residence"],
                ["commercial", "A rented or shared commercial kitchen"],
                ["other", "Somewhere else, or I'm not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q6"
                value={value}
                checked={answers.q6 === value}
                onChange={() => update({ q6: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q7") && (
          <Choice legend="What are your expected yearly gross sales from food, meat, and crops?">
            {(
              [
                ["under", "Less than $1,500,000"],
                ["equal", "Exactly $1,500,000"],
                ["over", "More than $1,500,000"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q7"
                value={value}
                checked={answers.q7 === value}
                onChange={() => update({ q7: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q8") && (
          <Choice
            legend="Which best describes your shelf-stable foods?"
            hint="Foods that need refrigeration or time control to stay safe should be entered as prepared foods."
          >
            {(
              [
                ["listed", "Baked goods, candy, honey or syrups, nuts, dried foods, or traditional high-acid, full-sugar jams"],
                [
                  "excluded",
                  "Pickled or fermented foods, low-sugar jams, pepper jelly, homemade hot sauce or barbecue sauce, cheesecake, homemade vanilla extract, or supplements",
                ],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Check
                key={value}
                id={`q8-${value}`}
                checked={answers.q8.includes(value)}
                onChange={() => update({ q8: toggle(answers.q8, value) })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q9") && (
          <Choice legend="Which path would you like to use for shelf-stable foods?">
            {(
              [
                ["hbv", "Home-based vendor"],
                ["homestead", "Homestead vendor or small farm"],
                ["unsure", "Not sure, show me the usual path"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q9"
                value={value}
                checked={answers.q9 === value}
                onChange={() => update({ q9: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q10") && (
          <Choice legend="What's your expected average yearly produce sales?">
            {(
              [
                ["lt25", "Less than $25,000"],
                ["mid", "$25,000 to less than $28,075"],
                ["gte28", "$28,075 or more"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q10"
                value={value}
                checked={answers.q10 === value}
                onChange={() => update({ q10: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q11") && (
          <Choice legend="Do any of your prepared foods contain meat or poultry?">
            {(
              [
                ["no", "No"],
                ["yes", "Yes"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q11"
                value={value}
                checked={answers.q11 === value}
                onChange={() => update({ q11: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q12-meat") && (
          <Choice legend="How will the meat be processed?" hint="If you use both methods, run the checker once for each.">
            {(
              [
                ["inspected", "Under USDA FSIS or Indiana BOAH inspection"],
                ["custom", "Custom-exempt processing without inspection"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q12m"
                value={value}
                checked={answers.q12Meat === value}
                onChange={() => update({ q12Meat: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q13-meat") && (
          <Choice legend="Were the meat animals raised on your own property?">
            {(
              [
                ["yes", "Yes"],
                ["no", "No"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q13m"
                value={value}
                checked={answers.q13Meat === value}
                onChange={() => update({ q13Meat: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q13-poultry") && (
          <Choice legend="Were the birds raised on your own property?">
            {(
              [
                ["yes", "Yes"],
                ["no", "No"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q13p"
                value={value}
                checked={answers.q13Poultry === value}
                onChange={() => update({ q13Poultry: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q14") && (
          <Choice legend="Which birds will you sell?">
            <Check
              id="q14-common"
              checked={answers.q14.includes("common")}
              onChange={() => update({ q14: toggle(answers.q14, "common") })}
              label="Chicken, turkey, duck, or other poultry besides quail"
            />
            <Check
              id="q14-quail"
              checked={answers.q14.includes("quail")}
              onChange={() => update({ q14: toggle(answers.q14, "quail") })}
              label="Quail"
            />
          </Choice>
        )}

        {visible.has("Q15") && (
          <Choice legend="How many birds will you slaughter and sell in a year?">
            {(
              [
                ["lt1000", "Fewer than 1,000"],
                ["mid", "1,000 to 20,000"],
                ["gt20000", "More than 20,000"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q15"
                value={value}
                checked={answers.q15 === value}
                onChange={() => update({ q15: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q16") && (
          <Choice legend="Will the rabbits be slaughtered and processed on a farm?">
            {(
              [
                ["yes", "Yes"],
                ["no", "No"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q16"
                value={value}
                checked={answers.q16 === value}
                onChange={() => update({ q16: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q17") && (
          <Choice legend="Are the eggs from your own flock?">
            <Radio name="q17" value="yes" checked={answers.q17 === "yes"} onChange={() => update({ q17: "yes" })} label="Yes" />
            <Radio name="q17" value="no" checked={answers.q17 === "no"} onChange={() => update({ q17: "no" })} label="No" />
          </Choice>
        )}

        {visible.has("Q18") && (
          <Choice legend="Which dairy products?">
            {(
              [
                ["raw", "Raw milk for people to drink"],
                ["pasteurized", "Pasteurized milk or dairy I'll make"],
                ["aged", "Cheese made from unpasteurized milk and aged"],
                ["ice_cream", "Homemade ice cream"],
              ] as const
            ).map(([value, label]) => (
              <Check
                key={value}
                id={`q18-${value}`}
                checked={answers.q18.includes(value)}
                onChange={() => update({ q18: toggle(answers.q18, value) })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q19") && (
          <Choice legend="Do you plan to sell gift baskets?">
            {(
              [
                ["no", "No"],
                ["own", "Yes, using only my own products"],
                ["mixed", "Yes, including items from other producers"],
              ] as const
            ).map(([value, label]) => (
              <Radio
                key={value}
                name="q19"
                value={value}
                checked={answers.q19 === value}
                onChange={() => update({ q19: value })}
                label={label}
              />
            ))}
          </Choice>
        )}

        {visible.has("Q20") && (
          <Choice legend="Will you sell any of these?">
            {(
              [
                ["none", "None of these"],
                ["candy", "Candy"],
                ["soft_drinks", "Soft drinks"],
                ["prepared", "Prepared food such as sandwiches or soups"],
                ["taxable_goods", "Arts, crafts, candles, cut flowers, or decorative items"],
                ["unsure", "Not sure"],
              ] as const
            ).map(([value, label]) => (
              <Check
                key={value}
                id={`q20-${value}`}
                checked={answers.q20.includes(value)}
                onChange={() => update({ q20: toggle(answers.q20, value, "none") })}
                label={label}
              />
            ))}
          </Choice>
        )}

        <Button type="submit" disabled={!answersComplete(answers)}>
          See my results
        </Button>
      </form>

      {report && (
        <div className="mt-8 flex flex-col gap-5" aria-live="polite">
          {report.intro && <p className="text-lg font-medium">{report.intro}</p>}
          {report.cards.map((c) => (
            <ResultView key={c.id} card={c} />
          ))}
          {report.tax && <ResultView card={report.tax} />}
          <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm" role="note">
            {report.notLegalAdvice} Last checked: {report.lastChecked}.
          </p>
          <LeadForm
            available={leadsAvailable}
            outcome={[...report.cards.map((c) => c.outcome), report.tax?.outcome].filter(Boolean).join(",")}
          />
        </div>
      )}
    </section>
  );
}
