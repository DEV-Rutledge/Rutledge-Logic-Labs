"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LegalNote } from "@/components/legal-note";
import { CHECKER_HREF, GUIDE_PATH, LAST_CHECKED, NOT_LEGAL_ADVICE } from "@/lib/vendor";
import { buildLabel } from "@/services/label-maker/build";
import { copiesToPrint, fitLabel, sheetsNeeded } from "@/services/label-maker/fit";
import { fitMessage, LABEL_SIZE_IDS, sizeById } from "@/services/label-maker/sizes";
import {
  CONFIRM_WITH_COUNTY_OR_IDOH,
  HOME_BASED_IDOH_WORDING_NOTE,
  HOME_BASED_WORDING_NOTE,
} from "@/services/label-maker/statements";
import { EMPTY_DRAFT, type FieldError, type LabelDraft, type LabelSizeId } from "@/services/label-maker/types";
import { fieldId, looksLikePoBox, validateDraft } from "@/services/label-maker/validate";
import { LabelSheet } from "./label-sheet";

const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3";

export function LabelMaker() {
  const [draft, setDraft] = useState<LabelDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [previewed, setPreviewed] = useState(false);
  const [live, setLive] = useState("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const errorMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of errors) map.set(e.field, e.message);
    return map;
  }, [errors]);

  const built = previewed ? buildLabel(draft) : null;
  const size = sizeById(draft.sizeId);
  const fit = built ? fitLabel(built, draft.sizeId) : null;
  const copies = copiesToPrint(draft.copiesMode, draft.copiesCount, size.perSheet);
  const sheetCount = sheetsNeeded(copies, size.perSheet);
  const canPrint = Boolean(built && fit?.fits);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
      const update = () => {
      const styles = getComputedStyle(el);
      const pad = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const width = el.clientWidth - pad;
      const sheetPx = 8 * 96;
      setScale(width > 0 ? Math.min(1, width / sheetPx) : 1);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [previewed]);

  function update<K extends keyof LabelDraft>(key: K, value: LabelDraft[K]) {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "unpackaged" && value === true) next.sizeId = "half";
      if (key === "category" && value === "homestead") next.statementChoice = "statute";
      return next;
    });
    setPreviewed(false);
    setErrors([]);
  }

  function onPreview(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateDraft(draft);
    setErrors(nextErrors);
    if (nextErrors.length > 0) {
      setPreviewed(false);
      setLive("Fix the errors listed before previewing the label.");
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setPreviewed(true);
    const label = buildLabel(draft);
    const nextFit = label ? fitLabel(label, draft.sizeId) : null;
    setLive(
      nextFit?.fits
        ? "Label preview is ready."
        : fitMessage(sizeById(draft.sizeId)),
    );
  }

  function onPrint() {
    if (!canPrint) return;
    window.print();
  }

  const poBox = looksLikePoBox(draft.producerAddress);
  const wordingNote =
    draft.category === "home-based"
      ? draft.statementChoice === "idoh-handbook"
        ? HOME_BASED_IDOH_WORDING_NOTE
        : HOME_BASED_WORDING_NOTE
      : NOT_LEGAL_ADVICE;

  return (
    <div className="label-maker">
      <form className="no-print flex flex-col gap-6" onSubmit={onPreview} noValidate>
        {errors.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-lg border border-destructive bg-card px-4 py-3"
          >
            <h2 className="text-lg font-semibold">Fix these before previewing</h2>
            <ul className="mt-2 list-disc pl-5">
              {errors.map((err) => (
                <li key={err.field}>
                  <a className="text-primary underline underline-offset-4" href={`#${fieldId(err.field)}`}>
                    {err.message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-sm text-muted-foreground">Your label isn&apos;t saved. Print or download it before you leave.</p>

        <fieldset className="min-w-0 max-w-full rounded-xl border border-border bg-card p-4" id="label-category">
          <legend className="px-1 text-base font-semibold">1. Which label do you need?</legend>
          <div className="mt-3 flex flex-col gap-2">
            <label htmlFor="label-category-home-based" className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                id="label-category-home-based"
                className="mt-1 size-5"
                type="radio"
                name="category"
                checked={draft.category === "home-based"}
                onChange={() => update("category", "home-based")}
                aria-describedby={errorMap.has("category") ? "label-category-error" : undefined}
              />
              <span>Home-based vendor (IC 16-42-5.3)</span>
            </label>
            <label htmlFor="label-category-homestead" className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                id="label-category-homestead"
                className="mt-1 size-5"
                type="radio"
                name="category"
                checked={draft.category === "homestead"}
                onChange={() => update("category", "homestead")}
              />
              <span>Homestead vendor or small farm (IC 16-42-5.4)</span>
            </label>
          </div>
          {errorMap.get("category") && (
            <p id="label-category-error" className="mt-2 text-sm font-medium">
              {errorMap.get("category")}
            </p>
          )}
          <p className="mt-3 flex flex-col gap-1 text-sm">
            <Link className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4" href={CHECKER_HREF}>
              Not sure? Use the Do I qualify? checker
            </Link>
            <span>
              Selling meat, poultry, rabbit or eggs? See the guide sections on{" "}
              <Link className="font-medium text-primary underline underline-offset-4" href={`${GUIDE_PATH}#label-meat-poultry`}>
                meat and poultry labels
              </Link>{" "}
              and{" "}
              <Link className="font-medium text-primary underline underline-offset-4" href={`${GUIDE_PATH}#label-rabbit`}>
                rabbit labels
              </Link>
              .
            </span>
          </p>
        </fieldset>

        {draft.category && (
        <fieldset className="min-w-0 max-w-full rounded-xl border border-border bg-card p-4">
          <legend className="px-1 text-base font-semibold">2. Product details</legend>
          <p className="mt-1 text-sm text-muted-foreground">Required fields depend on the category you chose. Optional fields still print if you fill them in.</p>

          <Field
            id="label-producerName"
            label="Producer name"
            required
            value={draft.producerName}
            error={errorMap.get("producerName")}
            onChange={(v) => update("producerName", v)}
          />
          <Field
            id="label-producerAddress"
            label="Producer address"
            required
            value={draft.producerAddress}
            error={errorMap.get("producerAddress")}
            hint="Use your primary residence address. A PO Box doesn't meet the requirement."
            warning={poBox ? "This looks like a PO Box. The handbook says a PO Box doesn't meet the requirement." : undefined}
            onChange={(v) => update("producerAddress", v)}
          />

          {draft.category === "home-based" && (
            <Field
              id="label-commonName"
              label="Common or usual name of the food"
              required
              value={draft.commonName}
              error={errorMap.get("commonName")}
              onChange={(v) => update("commonName", v)}
            />
          )}

          {draft.category === "homestead" && (
            <Field
              id="label-description"
              label="Description of the product"
              required
              value={draft.description}
              error={errorMap.get("description")}
              onChange={(v) => update("description", v)}
            />
          )}

          <Field
            id="label-ingredients"
            label="Ingredients, in descending order by weight"
            required
            multiline
            value={draft.ingredients}
            error={errorMap.get("ingredients")}
            hint="List ingredients in descending order by weight. One per line or comma-separated; they print in the order you enter."
            onChange={(v) => update("ingredients", v)}
          />

          <Field
            id="label-netWeight"
            label="Net weight or volume"
            required={draft.category === "home-based"}
            value={draft.netWeight}
            error={errorMap.get("netWeight")}
            hint='For example, "12 oz".'
            onChange={(v) => update("netWeight", v)}
          />

          <div className="mt-4">
            <label htmlFor="label-dateProcessed" className="font-medium">
              Date processed {draft.category === "home-based" ? "(required)" : "(optional)"}
            </label>
            <input
              id="label-dateProcessed"
              className={inputClass}
              type="date"
              value={draft.dateProcessed}
              onChange={(e) => update("dateProcessed", e.target.value)}
              aria-invalid={errorMap.has("dateProcessed") || undefined}
              aria-describedby={errorMap.has("dateProcessed") ? "label-dateProcessed-error" : undefined}
            />
            {errorMap.get("dateProcessed") && (
              <p id="label-dateProcessed-error" className="mt-1 text-sm font-medium">
                {errorMap.get("dateProcessed")}
              </p>
            )}
          </div>

          <Field
            id="label-contactAllergens"
            label="Allergens that might have come in contact with the food"
            required={draft.category === "homestead"}
            value={draft.contactAllergens}
            error={errorMap.get("contactAllergens")}
            hint={
              draft.category === "homestead"
                ? 'Required. You may enter "None known" only if you choose to.'
                : "Listing allergens isn't required for home-based vendors, but IDOH encourages it."
            }
            onChange={(v) => update("contactAllergens", v)}
          />

          {draft.category === "home-based" && (
            <Field
              id="label-allergenList"
              label="Allergen list"
              value={draft.allergenList}
              hint='Optional. If you enter a list, it prints as "Contains: …".'
              onChange={(v) => update("allergenList", v)}
            />
          )}

          {draft.category === "home-based" && (
            <fieldset className="mt-4">
              <legend className="font-medium">Required statement wording</legend>
              <p className="mt-1 text-sm text-muted-foreground">
                The statute wording is the default. Choose the IDOH handbook wording if your county asks for it.
              </p>
              <label htmlFor="statement-statute" className="mt-2 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  id="statement-statute"
                  className="mt-1 size-5"
                  type="radio"
                  name="statementChoice"
                  checked={draft.statementChoice === "statute"}
                  onChange={() => update("statementChoice", "statute")}
                />
                <span>Current statute wording (IC 16-42-5.3)</span>
              </label>
              <label htmlFor="statement-idoh" className="flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  id="statement-idoh"
                  className="mt-1 size-5"
                  type="radio"
                  name="statementChoice"
                  checked={draft.statementChoice === "idoh-handbook"}
                  onChange={() => update("statementChoice", "idoh-handbook")}
                />
                <span>IDOH handbook wording (Summer 2025)</span>
              </label>
            </fieldset>
          )}
        </fieldset>
        )}

        {draft.category && (
        <fieldset className="min-w-0 max-w-full rounded-xl border border-border bg-card p-4">
          <legend className="px-1 text-base font-semibold">3. Label size and copies</legend>
          <label htmlFor="label-unpackaged" className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
            <input
              id="label-unpackaged"
              className="mt-1 size-5"
              type="checkbox"
              checked={draft.unpackaged}
              onChange={(e) => update("unpackaged", e.target.checked)}
            />
            <span>This food is sold unpackaged (print a sign)</span>
          </label>

          <div className="mt-4 flex flex-col gap-2">
            {LABEL_SIZE_IDS.map((id) => {
              const option = sizeById(id);
              return (
                <label key={id} htmlFor={`size-${id}`} className="flex min-h-11 cursor-pointer items-start gap-3">
                  <input
                    id={`size-${id}`}
                    className="mt-1 size-5"
                    type="radio"
                    name="sizeId"
                    checked={draft.sizeId === id}
                    onChange={() => update("sizeId", id as LabelSizeId)}
                  />
                  <span>
                    {option.label} · {option.perSheet} per US Letter sheet
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Check your label sheet&apos;s size and set print scaling to 100% (Actual size).
          </p>

          <fieldset className="mt-4">
            <legend className="font-medium">Copies</legend>
            <label htmlFor="copies-fill" className="mt-2 flex min-h-11 cursor-pointer items-start gap-3">
              <input
                id="copies-fill"
                className="mt-1 size-5"
                type="radio"
                name="copiesMode"
                checked={draft.copiesMode === "fill"}
                onChange={() => update("copiesMode", "fill")}
              />
              <span>Fill the sheet</span>
            </label>
            <label htmlFor="copies-count" className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                id="copies-count"
                className="mt-1 size-5"
                type="radio"
                name="copiesMode"
                checked={draft.copiesMode === "count"}
                onChange={() => update("copiesMode", "count")}
              />
              <span>A number of labels</span>
            </label>
            {draft.copiesMode === "count" && (
              <div className="mt-2">
                <label htmlFor="label-copiesCount" className="font-medium">
                  Number of labels
                </label>
                <input
                  id="label-copiesCount"
                  className={inputClass}
                  type="number"
                  min={1}
                  max={200}
                  value={draft.copiesCount}
                  onChange={(e) => update("copiesCount", Number(e.target.value))}
                />
              </div>
            )}
          </fieldset>

          <label htmlFor="label-cutGuides" className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
            <input
              id="label-cutGuides"
              className="mt-1 size-5"
              type="checkbox"
              checked={draft.cutGuides}
              onChange={(e) => update("cutGuides", e.target.checked)}
            />
            <span>Show light cut guides</span>
          </label>
        </fieldset>
        )}

        {draft.category && (
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Preview label</Button>
        </div>
        )}
      </form>

      <div className="sr-only" aria-live="polite">
        {live}
      </div>

      {built && fit && (
        <section className="mt-8" aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="no-print text-2xl font-semibold">
            Preview
          </h2>
          {!fit.fits && (
            <p className="no-print mt-3 rounded-lg border border-destructive bg-card px-4 py-3" role="alert">
              {fitMessage(size)}
            </p>
          )}
          {fit.fits && (
            <p className="no-print mt-2 text-sm text-muted-foreground">
              {fit.bodyPt === fit.statementPt
                ? `All label text prints at ${fit.statementPt}-point type.`
                : `The statement prints at ${fit.statementPt}-point type. Other text prints at ${fit.bodyPt}-point type.`}
            </p>
          )}

          <div ref={previewWrapRef} className="no-print mt-4 overflow-hidden rounded-lg border border-border bg-white p-2">
            <div
              style={{
                width: `${8 * scale}in`,
                height: `${10.5 * scale * sheetCount}in`,
              }}
            >
              <div
                className="origin-top-left"
                style={{ transform: `scale(${scale})`, width: "8in" }}
              >
                {Array.from({ length: sheetCount }, (_, sheetIndex) => {
                  const remaining = copies - sheetIndex * size.perSheet;
                  const onSheet = Math.min(size.perSheet, remaining);
                  return (
                    <LabelSheet
                      key={sheetIndex}
                      label={built}
                      sizeId={draft.sizeId}
                      bodyPt={fit.bodyPt}
                      statementPt={fit.statementPt}
                      cutGuides={draft.cutGuides}
                      copiesOnSheet={onSheet}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="print-sheets" aria-hidden="true">
            {Array.from({ length: sheetCount }, (_, sheetIndex) => {
              const remaining = copies - sheetIndex * size.perSheet;
              const onSheet = Math.min(size.perSheet, remaining);
              return (
                <LabelSheet
                  key={sheetIndex}
                  label={built}
                  sizeId={draft.sizeId}
                  bodyPt={fit.bodyPt}
                  statementPt={fit.statementPt}
                  cutGuides={draft.cutGuides}
                  copiesOnSheet={onSheet}
                />
              );
            })}
          </div>

          <div className="no-print mt-4 flex flex-wrap gap-3">
            <Button type="button" onClick={onPrint} disabled={!canPrint}>
              Print
            </Button>
            <Button type="button" variant="outline" onClick={onPrint} disabled={!canPrint}>
              Download PDF
            </Button>
          </div>
          <p className="no-print mt-2 text-sm text-muted-foreground">
            Download PDF uses your browser&apos;s print dialog. Choose Save as PDF, Letter paper, and 100% scaling.
          </p>

          <div className="no-print mt-6 flex flex-col gap-3">
            <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm" role="note">
              {wordingNote}{" "}
              {draft.category === "home-based" && (
                <Link className="font-medium text-primary underline underline-offset-4" href={`${GUIDE_PATH}#label-home-based`}>
                  Read the home-based label section
                </Link>
              )}
            </p>
            <p className="text-sm">{CONFIRM_WITH_COUNTY_OR_IDOH}</p>
            {draft.category === "home-based" && (
              <p className="text-sm">
                If you sell online, post each product&apos;s label on your website.{" "}
                <Link className="font-medium text-primary underline underline-offset-4" href={`${GUIDE_PATH}#label-home-based`}>
                  See the guide
                </Link>
                .
              </p>
            )}
            <LegalNote />
            <p className="text-sm text-muted-foreground">Last checked: {LAST_CHECKED}.</p>
          </div>
        </section>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  required,
  hint,
  error,
  warning,
  multiline,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hint?: string;
  error?: string;
  warning?: string;
  multiline?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const warningId = warning ? `${id}-warning` : undefined;
  const described = [hintId, errorId, warningId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="mt-4">
      <label htmlFor={id} className="font-medium break-words">
        {label} {required ? "(required)" : "(optional)"}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className={`${inputClass} min-h-24 py-2`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={described}
        />
      ) : (
        <input
          id={id}
          className={inputClass}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={described}
        />
      )}
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {warning && (
        <p id={warningId} className="mt-1 text-sm font-medium">
          {warning}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
