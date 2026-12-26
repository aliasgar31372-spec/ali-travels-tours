import Stripe from "stripe";
import { evaluateCompliance } from "@/lib/compliance/engine";
import {
  getGlobalComplianceState,
  getJurisdictionProfile,
} from "@/lib/data/store";
import type { CustomerProvinceCode, ProvinceCode } from "@/types/database";

const processedWebhookIds = new Set<string>();

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function isStripeWebhookConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY?.trim() &&
      process.env.STRIPE_WEBHOOK_SECRET?.trim()
  );
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key, {
    typescript: true,
  });
}

export interface HostedCheckoutRequest {
  quotationNumber: string;
  title: string;
  amountCents: number;
  currency: "cad" | "usd";
  customerEmail: string;
  operatingProvince: ProvinceCode;
  customerProvince: CustomerProvinceCode;
  idempotencyKey: string;
  successUrl: string;
  cancelUrl: string;
}

/**
 * Creates a Stripe Hosted Checkout session.
 * Never accepts raw card numbers or CVVs.
 * Fails closed unless compliance approvals, kill switches, and Stripe keys permit payments.
 */
export async function createHostedCheckoutSession(
  req: HostedCheckoutRequest
): Promise<{ ok: boolean; sessionUrl?: string; sessionId?: string; reasonCode?: string; message: string }> {
  const [profile, globalState] = await Promise.all([
    getJurisdictionProfile(req.operatingProvince),
    getGlobalComplianceState(),
  ]);

  const compliance = evaluateCompliance({
    operatingProvince: req.operatingProvince,
    customerProvince: req.customerProvince,
    requestedAction: "live_payment",
    profile,
    globalState,
  });

  if (!compliance.allowed) {
    return {
      ok: false,
      reasonCode: compliance.reasonCode,
      message: compliance.message,
    };
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return {
      ok: false,
      reasonCode: "STRIPE_NOT_CONFIGURED",
      message: "Stripe payment credentials are not configured.",
    };
  }

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: req.customerEmail,
      line_items: [
        {
          price_data: {
            currency: req.currency,
            product_data: {
              name: req.title,
              description: `Quotation ${req.quotationNumber} — Ali Travels & Tours`,
            },
            unit_amount: req.amountCents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        quotationNumber: req.quotationNumber,
        operatingProvince: req.operatingProvince,
      },
      success_url: req.successUrl,
      cancel_url: req.cancelUrl,
    },
    { idempotencyKey: req.idempotencyKey }
  );

  return {
    ok: true,
    sessionId: session.id,
    sessionUrl: session.url ?? undefined,
    message: "Hosted checkout session created.",
  };
}

export function verifyAndDeduplicateWebhook(
  rawBody: string,
  signatureHeader: string | null
): { ok: boolean; event?: Stripe.Event; duplicate?: boolean; message: string } {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const stripe = getStripeClient();
  if (!stripe || !webhookSecret) {
    return { ok: false, message: "Stripe webhook secret is not configured." };
  }
  if (!signatureHeader) {
    return { ok: false, message: "Missing Stripe-Signature header." };
  }

  try {
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signatureHeader,
      webhookSecret
    );
    if (processedWebhookIds.has(event.id)) {
      return { ok: true, event, duplicate: true, message: "Duplicate event ignored idempotently." };
    }
    processedWebhookIds.add(event.id);
    return { ok: true, event, duplicate: false, message: "Webhook verified." };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid webhook signature.";
    return { ok: false, message: msg };
  }
}
