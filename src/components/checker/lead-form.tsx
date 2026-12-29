"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { INDIANA_COUNTIES } from "@/lib/indiana-counties";
import {
  CONSENT_CHECKBOX_LABEL,
  CONSENT_DETAIL,
  CONSENT_WORDING_VERSION,
  PRIVACY_PATH,
} from "@/lib/vendor";

const VENDOR_TYPES = [
  "Home-based vendor",
  "Homestead vendor or small farm",
  "Produce seller",
  "Egg, poultry, or livestock seller",
  "Farmers market or farm stand vendor",
  "Other",
] as const;

export function LeadForm({ available, outcome }: { available: boolean; outcome: string }) {
  const [email, setEmail] = useState("");
  const [county, setCounty] = useState("");
  const [vendorType, setVendorType] = useState("");
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  if (!available) {
    return (
      <section aria-labelledby="lead-heading" className="rounded-xl border border-border bg-card p-5">
        <h2 id="lead-heading" className="text-xl font-semibold">
          Want updates on selling as an Indiana vendor?
        </h2>
        <p className="mt-2">
          Email updates are not available yet. You already have your full results on this page.
        </p>
      </section>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setStatus("error");
      setMessage("Check the box if you'd like us to save your email. Otherwise, you can continue without saving.");
      return;
    }
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          county: county || undefined,
          vendorType: vendorType || undefined,
          consent: true,
          consentWordingVersion: CONSENT_WORDING_VERSION,
          checkerOutcome: outcome,
          company,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "I couldn't save that. Try again in a few minutes.");
        return;
      }
      setStatus("saved");
      setMessage("Your email is saved. We haven't sent you an email.");
    } catch {
      setStatus("error");
      setMessage("I couldn't save that. Try again in a few minutes.");
    }
  }

  return (
    <section aria-labelledby="lead-heading" className="rounded-xl border border-border bg-card p-5">
      <h2 id="lead-heading" className="text-xl font-semibold">
        Want updates on selling as an Indiana vendor?
      </h2>
      <p className="mt-2">
        Leave your email if you&apos;d like to hear from Rutledge Logic. This is optional, and you&apos;ve
        already seen your full results.
      </p>
      {status === "saved" ? (
        <p className="mt-4" role="status">
          {message}
        </p>
      ) : (
        <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <div className="hidden" aria-hidden="true">
            <label htmlFor="company">Company</label>
            <input
              id="company"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="lead-email" className="font-medium">
              Email
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3"
            />
          </div>
          <div>
            <label htmlFor="lead-county" className="font-medium">
              County (optional)
            </label>
            <select
              id="lead-county"
              name="county"
              value={county}
              onChange={(e) => setCounty(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3"
            >
              <option value="">Select a county</option>
              {INDIANA_COUNTIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lead-vendor-type" className="font-medium">
              Vendor type (optional)
            </label>
            <select
              id="lead-vendor-type"
              name="vendorType"
              value={vendorType}
              onChange={(e) => setVendorType(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3"
            >
              <option value="">Select a vendor type</option>
              {VENDOR_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lead-consent" className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                id="lead-consent"
                name="consent"
                type="checkbox"
                className="mt-1 size-5"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>{CONSENT_CHECKBOX_LABEL}</span>
            </label>
            <p className="mt-2 text-sm text-muted-foreground">
              {CONSENT_DETAIL} Read our{" "}
              <Link className="font-medium text-primary underline underline-offset-4" href={PRIVACY_PATH}>
                Privacy Policy
              </Link>
              .
            </p>
          </div>
          {message && (
            <p className="text-sm" role="alert">
              {message}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={status === "saving"}>
              Save my email
            </Button>
            <Button type="button" variant="outline" onClick={() => setDismissed(true)}>
              No thanks
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
