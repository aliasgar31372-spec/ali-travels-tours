import { NextResponse } from "next/server";
import {
  getGlobalComplianceState,
  isLiveDatabaseConnected,
} from "@/lib/data/store";
import { isResendConfigured } from "@/lib/email/service";
import { isStripeConfigured } from "@/lib/payments/stripe";

export async function GET() {
  const compliance = await getGlobalComplianceState();
  return NextResponse.json({
    status: "ok",
    brand: "Ali Travels & Tours",
    phase: compliance.phase,
    businessStatus: compliance.businessStatus,
    globalKillSwitchActive: compliance.killSwitchActive,
    liveBookingsEnabled: false,
    paymentsEnabled: false,
    integrations: {
      supabaseConfigured: isLiveDatabaseConnected(),
      resendConfigured: isResendConfigured(),
      stripeConfigured: isStripeConfigured(),
    },
    timestamp: new Date().toISOString(),
  });
}
