import { NextResponse } from "next/server";
import { subscribeNewsletter } from "@/lib/data/store";
import { isHoneypotTriggered, verifySameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { newsletterSubscribeSchema } from "@/lib/validation/schemas";

const CASL_CONSENT_TEXT =
  "I give express consent to receive occasional travel guides, planning updates, and announcements from Ali Travels & Tours. I understand I may unsubscribe at any time.";

export async function POST(request: Request) {
  const csrf = verifySameOrigin(request, { allowMissingOrigin: true });
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const ip = getClientIdentifier(request.headers);
  const rate = checkRateLimit(`newsletter:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (
    body &&
    typeof body === "object" &&
    isHoneypotTriggered((body as Record<string, unknown>).website)
  ) {
    return NextResponse.json({ ok: true, message: "Thank you for subscribing." });
  }

  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please enter a valid email and confirm express consent.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await subscribeNewsletter({
    email: parsed.data.email,
    fullName: parsed.data.fullName || undefined,
    province: parsed.data.province,
    consentText: CASL_CONSENT_TEXT,
  });

  return NextResponse.json({
    ok: true,
    alreadySubscribed: result.alreadySubscribed,
    unsubscribeToken: result.record.unsubscribe_token,
    message: result.alreadySubscribed
      ? "You are already subscribed to Ali Travels & Tours updates."
      : "Subscription confirmed with your recorded CASL consent.",
  });
}
