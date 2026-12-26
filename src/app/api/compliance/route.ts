import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/auth/session";
import {
  getGlobalComplianceState,
  getJurisdictionProfiles,
  toggleGlobalKillSwitch,
  updateJurisdictionProfile,
} from "@/lib/data/store";
import { complianceUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const [globalState, profiles] = await Promise.all([
    getGlobalComplianceState(),
    getJurisdictionProfiles(),
  ]);

  // Publicly return only sanitized non-sensitive status fields
  return NextResponse.json({
    global: globalState,
    jurisdictions: profiles.map((p) => ({
      province: p.province,
      display_name: p.display_name,
      registration_status: p.registration_status,
      individual_certification_status: p.individual_certification_status,
      allow_enquiries: p.allow_enquiries,
      allow_promotional_site: p.allow_promotional_site,
      allow_commercial_bookings: p.allow_commercial_bookings,
      allow_live_payments: p.allow_live_payments,
      tico_registration_verified: p.tico_registration_verified,
      tico_logo_authorized: p.tico_logo_authorized,
      kill_switch_active: p.kill_switch_active,
      applicable_disclosures: p.applicable_disclosures,
    })),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApiAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (typeof body.globalKillSwitchActive === "boolean") {
    const updatedGlobal = await toggleGlobalKillSwitch(
      body.globalKillSwitchActive,
      auth.session.email
    );
    return NextResponse.json({ ok: true, global: updatedGlobal });
  }

  const parsed = complianceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid compliance update payload.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { province, ...updates } = parsed.data;
  const updated = await updateJurisdictionProfile(
    province,
    updates,
    auth.session.email
  );
  return NextResponse.json({ ok: true, jurisdiction: updated });
}
