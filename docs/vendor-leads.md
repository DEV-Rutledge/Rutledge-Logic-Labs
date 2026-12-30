# Indiana vendor checker leads

The optional email form on the "Do I qualify?" checker stores a lead only after the visitor checks the opt-in box. The checker emails no one.

## Environment

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string. Optional. Without it the checker still works and the form says email updates are not available yet. |
| `GITHUB_TOKEN` | Existing optional read-only GitHub token for the catalog. |

Never commit real values.

## Neon setup (Ryan)

1. Create a Neon project on the free tier.
2. Copy the connection string.
3. In the Neon SQL editor, run `migrations/001_vendor_leads.sql`.
4. In Vercel, add `DATABASE_URL` for the Labs project. Do not put the value in git.
5. Redeploy after the env var is set.

This repo does not create the Neon database or change Vercel settings.

## Export one lead

Export selects every stored field, including `checker_outcome` (the checker outcome names, not the raw answers). In the Neon SQL editor, replace the email and run:

```sql
SELECT email, county, vendor_type, checker_outcome, consent_status,
       consent_wording_version, consented_at, unsubscribed_at, created_at, updated_at
FROM vendor_leads
WHERE email = 'person@example.com';
```

Download the result as CSV or JSON and send it to the person who asked.

## Delete one lead

Delete removes the whole row, including `checker_outcome`:

```sql
DELETE FROM vendor_leads
WHERE email = 'person@example.com';
```

## Unsubscribe

Each saved lead has an `unsubscribe_token`. The one-click link is:

`https://labs.rutledgelogic.com/unsubscribe?token=<unsubscribe_token>`

Opening that link marks the lead unsubscribed. Later emails, if Ryan sends any, must include that link.

## Privacy contact

The privacy page contact is [`ryan@rutledgelogic.com`](mailto:ryan@rutledgelogic.com) (`PRIVACY_CONTACT` in `src/lib/vendor.ts`).
