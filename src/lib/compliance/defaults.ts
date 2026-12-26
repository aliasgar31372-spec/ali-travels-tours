import type { JurisdictionProfile } from "@/types/database";
import type { GlobalComplianceState } from "./engine";

export const DEFAULT_GLOBAL_COMPLIANCE: GlobalComplianceState = {
  killSwitchActive: true,
  phase: "enquiry_only",
  liveBookingsEnabled: false,
  paymentsEnabled: false,
  businessStatus: "registration_pending",
};

/**
 * Safe default jurisdiction profiles when Supabase is not yet connected.
 * ZERO fabricated registration numbers, addresses, phone numbers, or emails.
 */
export const DEFAULT_JURISDICTION_PROFILES: JurisdictionProfile[] = [
  {
    id: "jp-ab-default",
    province: "AB",
    display_name: "Alberta (Calgary — Proposed Primary Office)",
    legal_name: "Ali Travels & Tours (Registration Pending)",
    operating_trade_name: "Ali Travels & Tours",
    legal_entity_identifier: null,
    office_city: "Calgary",
    office_address: null,
    office_telephone: null,
    registration_authority: "Alberta Provincial & City of Calgary Authorities (Pending)",
    registration_number: null,
    registration_status: "not_started",
    individual_certification_status: "not_started",
    approval_date: null,
    expiry_date: null,
    authorized_services: ["enquiry_intake"],
    applicable_disclosures: [
      "Ali Travels & Tours is a new business with registration pending. Enquiries submitted through this platform do not constitute confirmed travel bookings or payment obligations.",
      "Sample portfolio packages and sample itineraries are presented for demonstration and planning purposes until commercial pricing and supplier agreements are verified.",
    ],
    allow_enquiries: true,
    allow_promotional_site: true,
    allow_commercial_bookings: false,
    allow_live_payments: false,
    tico_registration_verified: false,
    tico_logo_authorized: false,
    kill_switch_active: true,
    compliance_notes:
      "Proposed primary operating location in Calgary, Alberta. Complete applicable municipal and provincial registrations before activating commercial booking or payments.",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "jp-on-default",
    province: "ON",
    display_name: "Ontario (Planned Expansion — Subject to TICO)",
    legal_name: "Ali Travels & Tours — Ontario Expansion (Planned)",
    operating_trade_name: "Ali Travels & Tours",
    legal_entity_identifier: null,
    office_city: "To Be Determined",
    office_address: null,
    office_telephone: null,
    registration_authority: "Travel Industry Council of Ontario (TICO) — Not Registered",
    registration_number: null,
    registration_status: "not_started",
    individual_certification_status: "not_started",
    approval_date: null,
    expiry_date: null,
    authorized_services: [],
    applicable_disclosures: [
      "Ontario expansion is planned and subject to applicable TICO registration and approval.",
      "Ali Travels & Tours is NOT currently TICO registered, licensed, certified, insured, or accredited, and does not sell travel services in Ontario.",
      "Individual TICO certification is distinct from travel agency registration.",
    ],
    allow_enquiries: false,
    allow_promotional_site: false,
    allow_commercial_bookings: false,
    allow_live_payments: false,
    tico_registration_verified: false,
    tico_logo_authorized: false,
    kill_switch_active: true,
    compliance_notes:
      "Keep all Ontario commercial travel-selling and promotional site flags disabled until applicable TICO registration is verified and approved.",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];
