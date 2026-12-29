import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/services/leads";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const result = await unsubscribeByToken(token);
  if (result === "unavailable") {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  if (result === "missing") {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  return POST(request);
}
