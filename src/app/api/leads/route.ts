import { NextResponse } from "next/server";
import { leadsConfigured } from "@/lib/env";
import { leadInputSchema, rateLimit, saveLead } from "@/services/leads";

export async function POST(request: Request) {
  if (!leadsConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Email updates are not available yet." },
      { status: 503 },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(ip)) {
    return NextResponse.json({ ok: false, error: "Please wait a few minutes and try again." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "I couldn't read that form." }, { status: 400 });
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    const consentIssue = parsed.error.issues.some((i) => i.path[0] === "consent");
    return NextResponse.json(
      {
        ok: false,
        error: consentIssue
          ? "Check the box if you'd like us to save your email. Otherwise, you can continue without saving."
          : "Enter a valid email address.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await saveLead(parsed.data);
    if (!result.stored && result.reason === "unavailable") {
      return NextResponse.json({ ok: false, error: "Email updates are not available yet." }, { status: 503 });
    }
    if (!result.stored) {
      return NextResponse.json({ ok: false, error: "I couldn't save that." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("leads: save failed");
    return NextResponse.json({ ok: false, error: "I couldn't save that. Try again in a few minutes." }, { status: 500 });
  }
}
