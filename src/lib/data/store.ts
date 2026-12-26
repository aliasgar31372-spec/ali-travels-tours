import type {
  AuditLogEntry,
  DestinationRecord,
  EnquiryRecord,
  EnquiryStatus,
  JurisdictionProfile,
  PackageRecord,
  ProvinceCode,
  QuotationRecord,
  TestimonialRecord,
} from "@/types/database";
import { INITIAL_DESTINATIONS } from "./destinations";
import { INITIAL_PACKAGES } from "./packages";
import {
  DEFAULT_GLOBAL_COMPLIANCE,
  DEFAULT_JURISDICTION_PROFILES,
} from "@/lib/compliance/defaults";
import {
  isEnvGlobalKillSwitchActive,
  type GlobalComplianceState,
} from "@/lib/compliance/engine";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase/server";

export interface NewsletterRecord {
  id: string;
  email: string;
  full_name: string | null;
  province: string | null;
  consent_given: boolean;
  consent_source: string;
  consent_text: string;
  consent_timestamp: string;
  status: "subscribed" | "unsubscribed";
  unsubscribe_token: string;
  unsubscribed_at: string | null;
}

interface MemoryStore {
  destinations: DestinationRecord[];
  packages: PackageRecord[];
  jurisdictions: JurisdictionProfile[];
  globalCompliance: GlobalComplianceState;
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  newsletter: NewsletterRecord[];
  auditLogs: AuditLogEntry[];
  testimonials: TestimonialRecord[];
}

const globalForStore = globalThis as unknown as {
  __attMemoryStore?: MemoryStore;
};

function getMemoryStore(): MemoryStore {
  if (!globalForStore.__attMemoryStore) {
    globalForStore.__attMemoryStore = {
      destinations: structuredClone(INITIAL_DESTINATIONS),
      packages: structuredClone(INITIAL_PACKAGES),
      jurisdictions: structuredClone(DEFAULT_JURISDICTION_PROFILES),
      globalCompliance: structuredClone(DEFAULT_GLOBAL_COMPLIANCE),
      enquiries: [],
      quotations: [],
      newsletter: [],
      auditLogs: [
        {
          id: "audit-init-1",
          actor_email: "system",
          actor_role: "system",
          action: "compliance.initialized_fail_closed",
          entity_type: "site_settings",
          entity_id: "global_compliance",
          province: null,
          previous_state: null,
          new_state: {
            killSwitchActive: true,
            abStatus: "not_started",
            onStatus: "not_started",
          },
          created_at: new Date().toISOString(),
        },
      ],
      testimonials: [], // Zero fabricated verified reviews!
    };
  }
  return globalForStore.__attMemoryStore;
}

export function isLiveDatabaseConnected(): boolean {
  return isSupabaseServiceRoleConfigured();
}

export async function getDestinations(): Promise<DestinationRecord[]> {
  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("destinations")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as DestinationRecord[];
      }
    }
  }
  return getMemoryStore().destinations.filter((d) => d.is_published);
}

export async function getDestinationBySlug(
  slug: string
): Promise<DestinationRecord | null> {
  const all = await getDestinations();
  return all.find((d) => d.slug === slug) ?? null;
}

export async function getPackages(filters?: {
  category?: string;
  destinationSlug?: string;
  featuredOnly?: boolean;
}): Promise<PackageRecord[]> {
  const all = getMemoryStore().packages.filter((p) => p.is_published);
  return all.filter((pkg) => {
    if (filters?.category && filters.category !== "all" && pkg.category !== filters.category) {
      return false;
    }
    if (
      filters?.destinationSlug &&
      pkg.destination_slug !== filters.destinationSlug
    ) {
      return false;
    }
    if (filters?.featuredOnly && !pkg.is_featured) {
      return false;
    }
    return true;
  });
}

export async function getPackageBySlug(slug: string): Promise<PackageRecord | null> {
  const all = await getPackages();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getVerifiedTestimonials(): Promise<TestimonialRecord[]> {
  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .eq("is_published", true)
        .eq("is_verified", true)
        .eq("is_sample", false);
      if (!error && data) return data as TestimonialRecord[];
    }
  }
  return getMemoryStore().testimonials.filter(
    (t) => t.is_published && t.is_verified && !t.is_sample
  );
}

export async function getGlobalComplianceState(): Promise<GlobalComplianceState> {
  const store = getMemoryStore();
  let state = { ...store.globalCompliance };

  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "global_compliance")
        .maybeSingle();
      if (data?.value) {
        const val = data.value as Record<string, unknown>;
        state = {
          killSwitchActive: Boolean(val.kill_switch_active ?? true),
          phase:
            val.phase === "live_booking_enabled"
              ? "live_booking_enabled"
              : "enquiry_only",
          liveBookingsEnabled: Boolean(val.live_bookings_enabled ?? false),
          paymentsEnabled: Boolean(val.payments_enabled ?? false),
          businessStatus:
            val.business_status === "registered"
              ? "registered"
              : "registration_pending",
        };
      }
    }
  }

  // Env kill switch always acts as an upper-bound fail-safe.
  if (isEnvGlobalKillSwitchActive()) {
    state.killSwitchActive = true;
  }

  return state;
}

export async function getJurisdictionProfiles(): Promise<JurisdictionProfile[]> {
  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("jurisdiction_profiles")
        .select("*")
        .order("province", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as JurisdictionProfile[];
      }
    }
  }
  return structuredClone(getMemoryStore().jurisdictions);
}

export async function getJurisdictionProfile(
  province: ProvinceCode
): Promise<JurisdictionProfile> {
  const profiles = await getJurisdictionProfiles();
  const found = profiles.find((p) => p.province === province);
  if (found) return found;
  return DEFAULT_JURISDICTION_PROFILES[0]!;
}

export async function saveEnquiry(
  enquiry: EnquiryRecord
): Promise<{ record: EnquiryRecord; persistedTo: "supabase" | "local_demo" }> {
  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("enquiries")
        .insert({
          reference_code: enquiry.reference_code,
          enquiry_type: enquiry.enquiry_type,
          status: enquiry.status,
          customer_name: enquiry.customer_name,
          customer_email: enquiry.customer_email,
          customer_phone: enquiry.customer_phone,
          customer_province: enquiry.customer_province,
          operating_province: enquiry.operating_province,
          destination_id: null,
          package_id: null,
          subject: enquiry.subject,
          travel_details: enquiry.travel_details,
          message: enquiry.message,
          budget_range: enquiry.budget_range,
          traveller_count: enquiry.traveller_count,
          departure_date: enquiry.departure_date,
          return_date: enquiry.return_date,
          privacy_consent: enquiry.privacy_consent,
          marketing_consent: enquiry.marketing_consent,
          compliance_snapshot: enquiry.compliance_snapshot,
        })
        .select("*")
        .single();
      if (!error && data) {
        return { record: data as EnquiryRecord, persistedTo: "supabase" };
      }
    }
  }

  const store = getMemoryStore();
  store.enquiries.unshift(enquiry);
  return { record: enquiry, persistedTo: "local_demo" };
}

export async function listEnquiries(filters?: {
  province?: string;
  enquiryType?: string;
  status?: string;
}): Promise<EnquiryRecord[]> {
  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      let query = supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (filters?.province && filters.province !== "all") {
        query = query.eq("operating_province", filters.province);
      }
      if (filters?.enquiryType && filters.enquiryType !== "all") {
        query = query.eq("enquiry_type", filters.enquiryType);
      }
      if (filters?.status && filters.status !== "all") {
        query = query.eq("status", filters.status);
      }
      const { data, error } = await query;
      if (!error && data) return data as EnquiryRecord[];
    }
  }

  return getMemoryStore().enquiries.filter((item) => {
    if (filters?.province && filters.province !== "all" && item.operating_province !== filters.province) {
      return false;
    }
    if (filters?.enquiryType && filters.enquiryType !== "all" && item.enquiry_type !== filters.enquiryType) {
      return false;
    }
    if (filters?.status && filters.status !== "all" && item.status !== filters.status) {
      return false;
    }
    return true;
  });
}

export async function findEnquiryByReferenceAndEmail(
  referenceCode: string,
  email: string
): Promise<EnquiryRecord | null> {
  const normalizedRef = referenceCode.trim().toUpperCase();
  const normalizedEmail = email.trim().toLowerCase();

  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { data } = await supabase
        .from("enquiries")
        .select("*")
        .eq("reference_code", normalizedRef)
        .ilike("customer_email", normalizedEmail)
        .maybeSingle();
      if (data) return data as EnquiryRecord;
    }
  }

  return (
    getMemoryStore().enquiries.find(
      (e) =>
        e.reference_code.toUpperCase() === normalizedRef &&
        e.customer_email.toLowerCase() === normalizedEmail
    ) ?? null
  );
}

export async function updateEnquiryStatus(
  id: string,
  updates: { status?: EnquiryStatus; internal_notes?: string },
  actorEmail: string
): Promise<EnquiryRecord | null> {
  const store = getMemoryStore();
  const target = store.enquiries.find((e) => e.id === id);
  if (target) {
    const prev = { status: target.status, internal_notes: target.internal_notes };
    if (updates.status) target.status = updates.status;
    if (updates.internal_notes !== undefined) target.internal_notes = updates.internal_notes;
    target.updated_at = new Date().toISOString();
    await recordAuditLog({
      actor_email: actorEmail,
      actor_role: "admin",
      action: "enquiry.updated",
      entity_type: "enquiries",
      entity_id: id,
      province: target.operating_province,
      previous_state: prev,
      new_state: { status: target.status, internal_notes: target.internal_notes },
    });
    return target;
  }
  return null;
}

export async function createQuotation(
  quotation: QuotationRecord,
  actorEmail: string
): Promise<QuotationRecord> {
  const store = getMemoryStore();
  store.quotations.unshift(quotation);
  await recordAuditLog({
    actor_email: actorEmail,
    actor_role: "admin",
    action: "quotation.created",
    entity_type: "quotations",
    entity_id: quotation.id,
    province: quotation.operating_province,
    previous_state: null,
    new_state: {
      quotation_number: quotation.quotation_number,
      total_amount: quotation.total_amount,
      is_pricing_verified: quotation.is_pricing_verified,
    },
  });
  return quotation;
}

export async function listQuotations(): Promise<QuotationRecord[]> {
  return structuredClone(getMemoryStore().quotations);
}

export async function subscribeNewsletter(input: {
  email: string;
  fullName?: string;
  province?: string;
  consentText: string;
}): Promise<{ record: NewsletterRecord; alreadySubscribed: boolean }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const store = getMemoryStore();
  const existing = store.newsletter.find(
    (s) => s.email.toLowerCase() === normalizedEmail
  );

  if (existing && existing.status === "subscribed") {
    return { record: existing, alreadySubscribed: true };
  }

  if (existing) {
    existing.status = "subscribed";
    existing.consent_given = true;
    existing.consent_timestamp = new Date().toISOString();
    existing.consent_text = input.consentText;
    existing.unsubscribed_at = null;
    return { record: existing, alreadySubscribed: false };
  }

  const record: NewsletterRecord = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    full_name: input.fullName?.trim() || null,
    province: input.province || null,
    consent_given: true,
    consent_source: "website_form",
    consent_text: input.consentText,
    consent_timestamp: new Date().toISOString(),
    status: "subscribed",
    unsubscribe_token: crypto.randomUUID(),
    unsubscribed_at: null,
  };
  store.newsletter.unshift(record);
  return { record, alreadySubscribed: false };
}

export async function unsubscribeNewsletter(token: string): Promise<boolean> {
  const store = getMemoryStore();
  const found = store.newsletter.find((s) => s.unsubscribe_token === token);
  if (!found) return false;
  found.status = "unsubscribed";
  found.unsubscribed_at = new Date().toISOString();
  return true;
}

export async function updateJurisdictionProfile(
  province: ProvinceCode,
  updates: Partial<JurisdictionProfile>,
  actorEmail: string
): Promise<JurisdictionProfile> {
  const store = getMemoryStore();
  const idx = store.jurisdictions.findIndex((j) => j.province === province);
  const current = idx >= 0 ? store.jurisdictions[idx]! : DEFAULT_JURISDICTION_PROFILES[0]!;
  const previousState = { ...current };

  const merged: JurisdictionProfile = {
    ...current,
    ...updates,
    province, // immutable
    updated_at: new Date().toISOString(),
  };

  // Hard server-side compliance guardrails (cannot be bypassed by API callers)
  if (merged.province === "ON") {
    if (merged.registration_status !== "approved" || !merged.tico_registration_verified) {
      merged.allow_commercial_bookings = false;
      merged.allow_live_payments = false;
      merged.tico_logo_authorized = false;
    }
  }
  if (merged.kill_switch_active) {
    merged.allow_commercial_bookings = false;
    merged.allow_live_payments = false;
  }

  if (idx >= 0) {
    store.jurisdictions[idx] = merged;
  } else {
    store.jurisdictions.push(merged);
  }

  await recordAuditLog({
    actor_email: actorEmail,
    actor_role: "admin",
    action: "compliance.jurisdiction_updated",
    entity_type: "jurisdiction_profiles",
    entity_id: merged.id,
    province,
    previous_state: previousState as unknown as Record<string, unknown>,
    new_state: merged as unknown as Record<string, unknown>,
  });

  return merged;
}

export async function toggleGlobalKillSwitch(
  killSwitchActive: boolean,
  actorEmail: string
): Promise<GlobalComplianceState> {
  const store = getMemoryStore();
  const prev = { ...store.globalCompliance };
  store.globalCompliance.killSwitchActive = killSwitchActive;
  if (killSwitchActive) {
    store.globalCompliance.liveBookingsEnabled = false;
    store.globalCompliance.paymentsEnabled = false;
  }

  await recordAuditLog({
    actor_email: actorEmail,
    actor_role: "admin",
    action: killSwitchActive
      ? "compliance.global_kill_switch_enabled"
      : "compliance.global_kill_switch_disabled",
    entity_type: "site_settings",
    entity_id: "global_compliance",
    province: null,
    previous_state: prev as unknown as Record<string, unknown>,
    new_state: store.globalCompliance as unknown as Record<string, unknown>,
  });

  return { ...store.globalCompliance };
}

export async function recordAuditLog(
  entry: Omit<AuditLogEntry, "id" | "created_at">
): Promise<void> {
  const record: AuditLogEntry = {
    ...entry,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };

  if (isLiveDatabaseConnected()) {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      await supabase.from("audit_logs").insert({
        actor_email: record.actor_email,
        actor_role: record.actor_role,
        action: record.action,
        entity_type: record.entity_type,
        entity_id: record.entity_id,
        province: record.province,
        previous_state: record.previous_state,
        new_state: record.new_state,
      });
    }
  }

  getMemoryStore().auditLogs.unshift(record);
}

export async function listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  return structuredClone(getMemoryStore().auditLogs.slice(0, limit));
}

export async function getAdminOverviewStats() {
  const enquiries = await listEnquiries();
  const quotations = await listQuotations();
  const destinations = await getDestinations();
  const newsletter = getMemoryStore().newsletter.filter(
    (s) => s.status === "subscribed"
  );

  return {
    totalEnquiries: enquiries.length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
    pendingQuotations: quotations.filter((q) => q.status === "draft" || q.status === "sent").length,
    confirmedBookings: 0, // Phase 1: enquiry only — never fabricate bookings
    verifiedRevenueCad: 0, // Only real settled transactions reported here
    destinationCount: destinations.length,
    newsletterSubscribers: newsletter.length,
    byType: {
      flight: enquiries.filter((e) => e.enquiry_type === "flight").length,
      hotel: enquiries.filter((e) => e.enquiry_type === "hotel").length,
      package: enquiries.filter((e) => e.enquiry_type === "package").length,
      custom_holiday: enquiries.filter((e) => e.enquiry_type === "custom_holiday").length,
      contact: enquiries.filter((e) => e.enquiry_type === "contact").length,
    },
  };
}
