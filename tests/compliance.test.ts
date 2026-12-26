import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  assessTicoApplicability,
  evaluateCompliance,
  isValidStatusTransition,
} from "@/lib/compliance/engine";
import {
  DEFAULT_GLOBAL_COMPLIANCE,
  DEFAULT_JURISDICTION_PROFILES,
} from "@/lib/compliance/defaults";
import type { JurisdictionProfile } from "@/types/database";

const getProfile = (province: "AB" | "ON"): JurisdictionProfile =>
  structuredClone(
    DEFAULT_JURISDICTION_PROFILES.find((p) => p.province === province)!
  );

describe("Dual-Jurisdiction Compliance Engine", () => {
  const originalKillSwitch = process.env.COMPLIANCE_GLOBAL_KILL_SWITCH;

  beforeEach(() => {
    process.env.COMPLIANCE_GLOBAL_KILL_SWITCH = "false";
  });

  afterEach(() => {
    process.env.COMPLIANCE_GLOBAL_KILL_SWITCH = originalKillSwitch;
  });

  it("allows non-binding AB enquiries by default but blocks commercial bookings & payments", () => {
    const ab = getProfile("AB");

    const enquiry = evaluateCompliance({
      operatingProvince: "AB",
      customerProvince: "AB",
      requestedAction: "submit_enquiry",
      profile: ab,
      globalState: DEFAULT_GLOBAL_COMPLIANCE,
    });
    expect(enquiry.allowed).toBe(true);
    expect(enquiry.canClaimRegistered).toBe(false);
    expect(enquiry.canDisplayTicoLogo).toBe(false);

    const booking = evaluateCompliance({
      operatingProvince: "AB",
      customerProvince: "AB",
      requestedAction: "commercial_booking",
      profile: ab,
      globalState: { ...DEFAULT_GLOBAL_COMPLIANCE, killSwitchActive: false, liveBookingsEnabled: true },
    });
    expect(booking.allowed).toBe(false);
    expect(booking.reasonCode).toBe("JURISDICTION_KILL_SWITCH_ACTIVE");
  });

  it("blocks ALL Ontario commercial activity, promotional site, enquiries, and TICO logo by default", () => {
    const on = getProfile("ON");
    for (const action of [
      "view_promotional_site",
      "submit_enquiry",
      "commercial_booking",
      "live_payment",
      "display_tico_logo",
    ] as const) {
      const result = evaluateCompliance({
        operatingProvince: "ON",
        customerProvince: "ON",
        requestedAction: action,
        profile: on,
        globalState: DEFAULT_GLOBAL_COMPLIANCE,
      });
      expect(result.allowed).toBe(false);
      expect(result.canDisplayTicoLogo).toBe(false);
    }
  });

  it("fails closed when the global kill switch is active even if jurisdiction is approved", () => {
    const ab = getProfile("AB");
    ab.registration_status = "approved";
    ab.registration_number = "VERIFIED-TEST-123";
    ab.kill_switch_active = false;
    ab.allow_commercial_bookings = true;

    const result = evaluateCompliance({
      operatingProvince: "AB",
      customerProvince: "AB",
      requestedAction: "commercial_booking",
      profile: ab,
      globalState: {
        ...DEFAULT_GLOBAL_COMPLIANCE,
        killSwitchActive: true,
        liveBookingsEnabled: true,
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.reasonCode).toBe("GLOBAL_KILL_SWITCH_ACTIVE");
  });

  it("blocks expired registrations", () => {
    const ab = getProfile("AB");
    ab.registration_status = "approved";
    ab.registration_number = "VERIFIED-TEST-123";
    ab.approval_date = "2024-01-01";
    ab.expiry_date = "2025-01-01";
    ab.kill_switch_active = false;
    ab.allow_commercial_bookings = true;

    const result = evaluateCompliance({
      operatingProvince: "AB",
      customerProvince: "AB",
      requestedAction: "commercial_booking",
      profile: ab,
      globalState: {
        ...DEFAULT_GLOBAL_COMPLIANCE,
        killSwitchActive: false,
        liveBookingsEnabled: true,
      },
      asOfDate: new Date("2026-06-01T00:00:00Z"),
    });
    expect(result.allowed).toBe(false);
    expect(result.reasonCode).toBe("REGISTRATION_EXPIRED");
    expect(result.canClaimRegistered).toBe(false);
  });

  it("blocks Ontario commercial bookings when status is approved but TICO agency verification is false", () => {
    const on = getProfile("ON");
    on.registration_status = "approved";
    on.individual_certification_status = "approved"; // distinct from agency registration
    on.registration_number = "PENDING-CHECK";
    on.tico_registration_verified = false;
    on.kill_switch_active = false;
    on.allow_commercial_bookings = true;

    const result = evaluateCompliance({
      operatingProvince: "ON",
      customerProvince: "ON",
      requestedAction: "commercial_booking",
      profile: on,
      globalState: {
        ...DEFAULT_GLOBAL_COMPLIANCE,
        killSwitchActive: false,
        liveBookingsEnabled: true,
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.reasonCode).toBe("TICO_REGISTRATION_UNVERIFIED");
    expect(result.canDisplayTicoLogo).toBe(false);
  });

  it("permits Ontario commercial bookings & TICO logo only when all approvals & flags are verified", () => {
    const on = getProfile("ON");
    on.registration_status = "approved";
    on.registration_number = "VERIFIED-ON-REG";
    on.tico_registration_verified = true;
    on.tico_logo_authorized = true;
    on.kill_switch_active = false;
    on.allow_commercial_bookings = true;
    on.expiry_date = "2030-12-31";

    const booking = evaluateCompliance({
      operatingProvince: "ON",
      customerProvince: "ON",
      requestedAction: "commercial_booking",
      profile: on,
      globalState: {
        ...DEFAULT_GLOBAL_COMPLIANCE,
        killSwitchActive: false,
        liveBookingsEnabled: true,
      },
      asOfDate: new Date("2026-06-01T00:00:00Z"),
    });
    expect(booking.allowed).toBe(true);
    expect(booking.canDisplayTicoLogo).toBe(true);
    expect(booking.canClaimRegistered).toBe(true);
  });

  it("evaluates TICO applicability with nuance instead of assuming automatic trigger", () => {
    const assessment = assessTicoApplicability("AB", "ON", "direct_from_operating_office");
    expect(assessment.requiresTicoReview).toBe(true);
    expect(assessment.note.toLowerCase()).toContain("do not assume");
  });

  it("enforces allowed compliance status transitions", () => {
    expect(isValidStatusTransition("not_started", "application_in_progress")).toBe(true);
    expect(isValidStatusTransition("not_started", "approved")).toBe(false);
    expect(isValidStatusTransition("under_review", "approved")).toBe(true);
    expect(isValidStatusTransition("approved", "suspended")).toBe(true);
  });
});
