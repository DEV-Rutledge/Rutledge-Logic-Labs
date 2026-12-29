import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { leadsConfigured } from "@/lib/env";
import { PRIVACY_PATH } from "@/lib/vendor";
import { unsubscribeByToken } from "@/services/leads";

export const metadata: Metadata = {
  title: "Unsubscribe · Rutledge Logic Labs",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token ?? "";
  let state: "missing-token" | "unavailable" | "ok" | "unknown" = "missing-token";
  if (!token) state = "missing-token";
  else if (!leadsConfigured()) state = "unavailable";
  else {
    const result = await unsubscribeByToken(token);
    state = result === "ok" ? "ok" : result === "unavailable" ? "unavailable" : "unknown";
  }

  return (
    <>
      <SiteHeader>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Unsubscribe</h1>
      </SiteHeader>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        {state === "ok" && (
          <p>
            You are unsubscribed. We will not email this address unless you opt in again. You can
            still use the checker without joining the list.
          </p>
        )}
        {state === "missing-token" && (
          <p>
            This page needs the unsubscribe link from an email. If you want a copy of your data or
            want it deleted, use the contact on the{" "}
            <Link className="font-medium text-primary underline underline-offset-4" href={PRIVACY_PATH}>
              privacy page
            </Link>
            .
          </p>
        )}
        {state === "unavailable" && (
          <p>Email updates are not available yet, so there is nothing to unsubscribe from.</p>
        )}
        {state === "unknown" && (
          <p>
            That unsubscribe link did not match a saved email. If you still want off the list, use
            the contact on the{" "}
            <Link className="font-medium text-primary underline underline-offset-4" href={PRIVACY_PATH}>
              privacy page
            </Link>
            .
          </p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
