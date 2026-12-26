import type {
  ComplianceStatus,
  CustomerProvinceCode,
  JurisdictionProfile,
  ProvinceCode,
} from "@/types/database";

export interface GlobalComplianceState {
  killSwitchActive: boolean;
  phase: "enquiry_only" | "live_booking_enabled";
  liveBookingsEnabled: boolean;
  paymentsEnabled: boolean;
  businessStatus: "registration_pending" | "registered";
}

export interface ComplianceEvaluationInput {
  operatingProvince: ProvinceCode;
  customerProvince: CustomerProvinceCode;
  requestedAction:
    | "view_promotional_site"
    | "submit_enquiry"
    | "commercial_booking"
    | "live_payment"
    | "display_tico_logo";
  salesArrangement?: "direct_from_operating_office" | "ontario_branch_or_solicitation" | "unspecified";
  profile: JurisdictionProfile;
  globalState: GlobalComplianceState;
  asOfDate?: Date;
}

export interface ComplianceEvaluationResult {
  allowed: boolean;
  reasonCode:
    | "ALLOWED"
    | "GLOBAL_KILL_SWITCH_ACTIVE"
    | "JURISDICTION_KILL_SWITCH_ACTIVE"
    | "REGISTRATION_NOT_APPROVED"
    | "REGISTRATION_EXPIRED"
    | "TICO_REGISTRATION_UNVERIFIED"
    | "TICO_LOGO_UNAUTHORIZED"
    | "FEATURE_DISABLED_BY_POLICY"
    | "LIVE_BOOKING_PHASE_LOCKED"
    | "PAYMENTS_PHASE_LOCKED";
  message: string;
  requiresTicoReview: boolean;
  ticoReviewNote: string;
  disclosures: string[];
  canDisplayTicoLogo: boolean;
  canClaimRegistered: boolean;
}

export const ALLOWED_STATUS_TRANSITIONS: Record<ComplianceStatus, ComplianceStatus[]> = {
  not_started: ["application_in_progress"],
  application_in_progress: ["under_review", "not_started"],
  under_review: ["approved", "application_in_progress", "suspended"],
  approved: ["suspended", "expired", "under_review"],
  suspended: ["under_review", "application_in_progress", "expired"],
  expired: ["application_in_progress", "under_review"],
};

export function isValidStatusTransition(
  from: ComplianceStatus,
  to: ComplianceStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isProfileExpired(profile: JurisdictionProfile, asOfDate = new Date()): boolean {
  if (profile.registration_status === "expired") return true;
  if (!profile.expiry_date) return false;
  const expiry = new Date(`${profile.expiry_date}T23:59:59Z`);
  if (Number.isNaN(expiry.getTime())) return true;
  return asOfDate.getTime() > expiry.getTime();
}

export function isEnvGlobalKillSwitchActive(): boolean {
  const val = process.env.COMPLIANCE_GLOBAL_KILL_SWITCH;
  // Fail-closed: if unset or not explicitly "false", keep kill switch active.
  if (val === undefined || val === "") return true;
  return val.toLowerCase() !== "false";
}

/**
 * Determines whether Ontario/TICO applicability warrants legal/compliance review.
 * IMPORTANT: Never assumes every customer in Ontario automatically makes a transaction
 * subject to TICO. Considers operating location, sales arrangement, and province.
 */
export function assessTicoApplicability(
  operatingProvince: ProvinceCode,
  customerProvince: CustomerProvinceCode,
  salesArrangement: ComplianceEvaluationInput["salesArrangement"] = "unspecified"
): { requiresTicoReview: boolean; note: string } {
  if (operatingProvince === "ON") {
    return {
      requiresTicoReview: true,
      note: "Operating location is Ontario. Applicable Ontario travel industry legislation (TICO agency registration and separate individual certification) applies before commercial selling.",
    };
  }
  if (salesArrangement === "ontario_branch_or_solicitation") {
    return {
      requiresTicoReview: true,
      note: "Transaction involves Ontario branch presence or active Ontario solicitation. Verify TICO registration applicability with legal counsel before proceeding.",
    };
  }
  if (customerProvince === "ON") {
    return {
      requiresTicoReview: true,
      note: "Customer resides in Ontario while operating location is Alberta. Do not assume TICO automatically applies or does not apply — assess based on actual operating location, legal structure, sales arrangement, and Ontario statutory rules.",
    };
  }
  return {
    requiresTicoReview: false,
    note: "Operating location and customer residence are outside Ontario. Apply Alberta and applicable federal/municipal compliance requirements.",
  };
}

export function evaluateCompliance(
  input: ComplianceEvaluationInput
): ComplianceEvaluationResult {
  const {
    operatingProvince,
    customerProvince,
    requestedAction,
    salesArrangement = "unspecified",
    profile,
    globalState,
    asOfDate = new Date(),
  } = input;

  const expired = isProfileExpired(profile, asOfDate);
  const effectiveKillSwitch = globalState.killSwitchActive || isEnvGlobalKillSwitchActive();
  const ticoAssessment = assessTicoApplicability(
    operatingProvince,
    customerProvince,
    salesArrangement
  );

  const canClaimRegistered =
    profile.registration_status === "approved" &&
    !expired &&
    Boolean(profile.registration_number && profile.registration_number.trim().length > 0) &&
    (profile.province !== "ON" || profile.tico_registration_verified);

  const canDisplayTicoLogo =
    profile.province === "ON" &&
    canClaimRegistered &&
    profile.tico_registration_verified &&
    profile.tico_logo_authorized &&
    !profile.kill_switch_active &&
    !effectiveKillSwitch;

  const baseMeta = {
    requiresTicoReview: ticoAssessment.requiresTicoReview,
    ticoReviewNote: ticoAssessment.note,
    disclosures: profile.applicable_disclosures,
    canDisplayTicoLogo,
    canClaimRegistered,
  };

  if (requestedAction === "display_tico_logo") {
    if (canDisplayTicoLogo) {
      return { ...baseMeta, allowed: true, reasonCode: "ALLOWED", message: "TICO logo display authorized." };
    }
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "TICO_LOGO_UNAUTHORIZED",
      message: "TICO logo display is prohibited until Ontario agency registration is verified, approved, unexpired, and authorized.",
    };
  }

  // Non-commercial general enquiry intake (AB or pre-approved preview)
  if (requestedAction === "submit_enquiry") {
    if (profile.province === "ON" && !profile.allow_enquiries) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "FEATURE_DISABLED_BY_POLICY",
        message: "Ontario commercial enquiries are currently disabled pending applicable TICO registration and administrative approval.",
      };
    }
    if (!profile.allow_enquiries) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "FEATURE_DISABLED_BY_POLICY",
        message: "Enquiries are currently disabled for this operating jurisdiction.",
      };
    }
    return {
      ...baseMeta,
      allowed: true,
      reasonCode: "ALLOWED",
      message: "Non-binding enquiry intake permitted. No booking confirmation or payment obligation is created.",
    };
  }

  if (requestedAction === "view_promotional_site") {
    if (profile.province === "ON" && !profile.allow_promotional_site) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "REGISTRATION_NOT_APPROVED",
        message: "Ontario promotional website publishing is disabled pending TICO registration and compliance approval.",
      };
    }
    return {
      ...baseMeta,
      allowed: profile.allow_promotional_site,
      reasonCode: profile.allow_promotional_site ? "ALLOWED" : "FEATURE_DISABLED_BY_POLICY",
      message: profile.allow_promotional_site
        ? "Promotional preview allowed."
        : "Promotional visibility disabled for this jurisdiction.",
    };
  }

  // Commercial booking & live payment checks (strictly fail-closed)
  if (effectiveKillSwitch) {
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "GLOBAL_KILL_SWITCH_ACTIVE",
      message: "Commercial transactions are disabled by the global compliance kill switch.",
    };
  }

  if (profile.kill_switch_active) {
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "JURISDICTION_KILL_SWITCH_ACTIVE",
      message: `Commercial transactions are disabled by the ${profile.province} jurisdiction compliance kill switch.`,
    };
  }

  if (profile.registration_status !== "approved") {
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "REGISTRATION_NOT_APPROVED",
      message: `${profile.province} registration status is '${profile.registration_status}'. Approval is required before commercial operations.`,
    };
  }

  if (expired) {
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "REGISTRATION_EXPIRED",
      message: `${profile.province} registration has expired. Commercial functionality is disabled.`,
    };
  }

  if (profile.province === "ON" && !profile.tico_registration_verified) {
    return {
      ...baseMeta,
      allowed: false,
      reasonCode: "TICO_REGISTRATION_UNVERIFIED",
      message: "Ontario travel agency TICO registration is not verified. Commercial selling is blocked.",
    };
  }

  if (requestedAction === "commercial_booking") {
    if (!globalState.liveBookingsEnabled) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "LIVE_BOOKING_PHASE_LOCKED",
        message: "Live bookings are locked in Phase 1 (Enquiry Only).",
      };
    }
    if (!profile.allow_commercial_bookings) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "FEATURE_DISABLED_BY_POLICY",
        message: `Commercial bookings are disabled by policy for ${profile.province}.`,
      };
    }
    return {
      ...baseMeta,
      allowed: true,
      reasonCode: "ALLOWED",
      message: "Commercial booking permitted under verified jurisdiction profile.",
    };
  }

  if (requestedAction === "live_payment") {
    if (!globalState.paymentsEnabled) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "PAYMENTS_PHASE_LOCKED",
        message: "Customer payment collection is disabled until commercial, supplier, and legal approvals are fulfilled.",
      };
    }
    if (!profile.allow_live_payments) {
      return {
        ...baseMeta,
        allowed: false,
        reasonCode: "FEATURE_DISABLED_BY_POLICY",
        message: `Live payment collection is disabled by policy for ${profile.province}.`,
      };
    }
    return {
      ...baseMeta,
      allowed: true,
      reasonCode: "ALLOWED",
      message: "Payment collection permitted under verified jurisdiction profile.",
    };
  }

  return {
    ...baseMeta,
    allowed: false,
    reasonCode: "FEATURE_DISABLED_BY_POLICY",
    message: "Requested action is not authorized.",
  };
}
