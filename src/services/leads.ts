import { randomBytes } from "node:crypto";
import { z } from "zod";
import { INDIANA_COUNTIES } from "@/lib/indiana-counties";
import { CONSENT_WORDING_VERSION } from "@/lib/vendor";
import { getSql } from "@/integrations/neon";

export const VENDOR_TYPES = [
  "Home-based vendor",
  "Homestead vendor or small farm",
  "Produce seller",
  "Egg, poultry, or livestock seller",
  "Farmers market or farm stand vendor",
  "Other",
] as const;

export const leadInputSchema = z.object({
  email: z.string().trim().email().max(254),
  county: z.enum(INDIANA_COUNTIES).optional(),
  vendorType: z.enum(VENDOR_TYPES).optional(),
  consent: z.literal(true),
  consentWordingVersion: z.string().min(1).max(40),
  checkerOutcome: z.string().max(400).optional(),
  company: z.string().max(200).optional(),
});

export type LeadInput = z.infer<typeof leadInputSchema>;

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 8;

export function rateLimit(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function resetRateLimit() {
  hits.clear();
}

function newToken(): string {
  return randomBytes(24).toString("hex");
}

export async function saveLead(input: LeadInput): Promise<{ stored: boolean; reason?: string }> {
  if (input.company) return { stored: false, reason: "rejected" };
  if (input.consentWordingVersion !== CONSENT_WORDING_VERSION) {
    return { stored: false, reason: "consent" };
  }
  const sql = getSql();
  if (!sql) return { stored: false, reason: "unavailable" };

  const email = input.email.toLowerCase();
  const token = newToken();
  await sql`
    INSERT INTO vendor_leads (
      email, county, vendor_type, checker_outcome, consent_status,
      consent_wording_version, consented_at, unsubscribe_token, unsubscribed_at, updated_at
    ) VALUES (
      ${email}, ${input.county ?? null}, ${input.vendorType ?? null}, ${input.checkerOutcome ?? null},
      'opted_in', ${input.consentWordingVersion}, now(), ${token}, null, now()
    )
    ON CONFLICT (email) DO UPDATE SET
      county = EXCLUDED.county,
      vendor_type = EXCLUDED.vendor_type,
      checker_outcome = EXCLUDED.checker_outcome,
      consent_status = 'opted_in',
      consent_wording_version = EXCLUDED.consent_wording_version,
      consented_at = now(),
      unsubscribe_token = COALESCE(vendor_leads.unsubscribe_token, EXCLUDED.unsubscribe_token),
      unsubscribed_at = null,
      updated_at = now()
  `;
  return { stored: true };
}

export async function unsubscribeByToken(token: string): Promise<"ok" | "missing" | "unavailable"> {
  if (!/^[a-f0-9]{48}$/.test(token)) return "missing";
  const sql = getSql();
  if (!sql) return "unavailable";
  const rows = await sql`
    UPDATE vendor_leads
    SET consent_status = 'unsubscribed', unsubscribed_at = now(), updated_at = now()
    WHERE unsubscribe_token = ${token}
    RETURNING id
  `;
  return rows.length > 0 ? "ok" : "missing";
}
