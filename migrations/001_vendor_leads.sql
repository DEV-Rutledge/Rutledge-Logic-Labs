-- Consented Indiana vendor-guide leads. Run this in the Neon SQL editor after
-- DATABASE_URL is set. The app never creates the table on its own.

CREATE TABLE IF NOT EXISTS vendor_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  county text,
  vendor_type text,
  checker_outcome text,
  consent_status text NOT NULL CHECK (consent_status IN ('opted_in', 'unsubscribed')),
  consent_wording_version text NOT NULL,
  consented_at timestamptz NOT NULL,
  unsubscribe_token text NOT NULL,
  unsubscribed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vendor_leads_email_unique UNIQUE (email),
  CONSTRAINT vendor_leads_token_unique UNIQUE (unsubscribe_token)
);

CREATE INDEX IF NOT EXISTS vendor_leads_consent_status_idx ON vendor_leads (consent_status);
