import { NextResponse } from "next/server";
import {
  PREVIEW_GATE_COOKIE,
  isPreviewGateEnabled,
  signPreviewToken,
} from "@/lib/security/preview-gate";

export async function POST(request: Request) {
  if (!isPreviewGateEnabled()) {
    return NextResponse.json({ ok: true, enabled: false });
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const expectedPassword = process.env.SITE_ACCESS_PASSWORD?.trim() || "";
  if (!body.password || body.password !== expectedPassword) {
    return NextResponse.json(
      { error: "Incorrect preview access password." },
      { status: 401 }
    );
  }

  const secret = process.env.SITE_ACCESS_COOKIE_SECRET || expectedPassword;
  const token = await signPreviewToken(secret, expectedPassword);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PREVIEW_GATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
