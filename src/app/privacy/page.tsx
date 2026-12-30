import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PRIVACY_CONTACT, PRIVACY_PATH, UNSUBSCRIBE_PATH } from "@/lib/vendor";

export const metadata: Metadata = {
  title: "Privacy · Rutledge Logic Labs",
  description: "What the Indiana vendor checker collects, why, and how to unsubscribe or ask for a copy or deletion.",
  alternates: { canonical: PRIVACY_PATH },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Privacy</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          This page covers the optional email form on the Indiana vendor checker.
        </p>
      </SiteHeader>
      <main className="guide-prose mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <h2>Who this is</h2>
        <p>
          Rutledge Logic Labs is the free-tools site at labs.rutledgelogic.com. It is separate from
          paid client work. This page covers the optional lead form on the &quot;Do I qualify?&quot;
          checker.
        </p>

        <h2>What the checker collects</h2>
        <p>
          You can use the checker and read every result without giving an email. Checker answers stay
          in the page while you use it. They are not saved to a database, analytics, local storage, or
          the URL.
        </p>
        <p>If you check the opt-in box and choose Save my email, we store:</p>
        <ul>
          <li>Your email address</li>
          <li>Your county, if you entered one</li>
          <li>Your vendor type, if you entered one</li>
          <li>The checker outcome names from that visit, so we know which topics you asked about</li>
          <li>That you opted in, the consent wording version, and the time you opted in</li>
          <li>An unsubscribe token used only for the one-click unsubscribe link</li>
        </ul>
        <p>The opt-in box starts unchecked. Nothing is stored unless you check it and submit the form.</p>

        <h2>Why</h2>
        <p>
          We store this so Rutledge Logic can email you updates about Indiana vendor rules, guides,
          and free tools, if you asked for that. The checker itself emails no one. Saving the form
          does not send a confirmation, welcome, or results email.
        </p>

        <h2>Consent</h2>
        <p>
          Saving a lead requires an explicit yes. The server rejects a submission that does not
          include that consent. You can use the checker without joining the list.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep a lead until you unsubscribe or ask us to delete it. After you unsubscribe, we keep
          the record marked unsubscribed so we do not email that address again unless you opt in
          later.
        </p>

        <h2>Unsubscribe</h2>
        <p>
          Any later email will include a one-click unsubscribe link. Opening that link marks the lead
          unsubscribed. You do not need to sign in. You can also start from{" "}
          <Link href={UNSUBSCRIBE_PATH}>the unsubscribe page</Link> if you have the link from an
          email.
        </p>

        <h2>Export or delete</h2>
        <p>
          You can ask for a copy of your lead data, or ask us to delete it. Contact:{" "}
          <a href={`mailto:${PRIVACY_CONTACT}`}>{PRIVACY_CONTACT}</a>. We will export the stored
          fields in a common machine-readable format, or delete the row.
        </p>
        <p>
          Ryan can export one lead from Neon with a query that selects the row by email, and can
          delete that row on request. The steps are in the repository handoff notes. Do not put
          connection strings in email.
        </p>

        <h2>No selling or sharing</h2>
        <p>
          We do not sell lead data. We do not share it with advertisers. We do not send it to
          analytics or advertising tools. Vercel Web Analytics on this site counts page views without
          cookies and does not receive the lead form.
        </p>

        <h2>Cookies</h2>
        <p>The checker and the lead form do not set cookies.</p>

        <h2>Indiana label maker</h2>
        <p>
          The Indiana label maker stores nothing. Label details stay in the page while you use it.
          They are not saved to a database, analytics, local storage, or the URL. Refreshing the page
          clears the form. This tool does not show an email form. If an optional email form is added
          later, it will follow the farm vendor hub consent.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
