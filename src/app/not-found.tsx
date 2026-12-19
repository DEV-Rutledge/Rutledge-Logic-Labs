import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <h1 className="text-3xl font-semibold">I couldn&apos;t find that one</h1>
        <p className="mt-3 max-w-prose">
          It may have moved or been removed.{" "}
          <Link className="font-medium text-primary underline underline-offset-4" href="/">
            See all the tools
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
