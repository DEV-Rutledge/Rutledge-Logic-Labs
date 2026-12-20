import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Rutledge Logic Labs",
  description: "Free, open-source tools Ryan builds and gives away.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col">
        {children}
        {/* Cookieless page-view counts. Vercel only: its script URL doesn't exist anywhere else. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
