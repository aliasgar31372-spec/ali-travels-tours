import { NextResponse } from "next/server";
import { verifyAndDeduplicateWebhook } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  const result = verifyAndDeduplicateWebhook(rawBody, signature);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  if (result.duplicate) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  // Event handling executes ONLY after signature verification and idempotency check.
  // Live payment processing remains disabled during Phase 1 (Enquiry Only).
  return NextResponse.json({
    received: true,
    eventType: result.event?.type ?? "unknown",
    duplicate: false,
  });
}
