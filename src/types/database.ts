export type ProvinceCode = "AB" | "ON";

export type CustomerProvinceCode =
  | "AB"
  | "ON"
  | "BC"
  | "SK"
  | "MB"
  | "QC"
  | "NB"
  | "NS"
  | "PE"
  | "NL"
  | "YT"
  | "NT"
  | "NU"
  | "INTL";

export type UserRole = "customer" | "staff" | "admin";

export type ComplianceStatus =
  | "not_started"
  | "application_in_progress"
  | "under_review"
  | "approved"
  | "suspended"
  | "expired";

export type ApprovalScope =
  | "agency_registration"
  | "individual_certification"
  | "municipal_licence"
  | "promotional_website"
  | "commercial_booking"
  | "payment_collection"
  | "tico_logo_display";

export type PackageCategory =
  | "family"
  | "honeymoon"
  | "luxury"
  | "adventure"
  | "group"
  | "cultural"
  | "customized";

export type EnquiryType =
  | "flight"
  | "hotel"
  | "package"
  | "custom_holiday"
  | "contact";

export type EnquiryStatus =
  | "new"
  | "in_review"
  | "quoted"
  | "awaiting_customer"
  | "confirmed"
  | "closed_won"
  | "closed_lost"
  | "cancelled";

export type AvailabilityStatus =
  | "enquiry_only"
  | "available"
  | "limited"
  | "sold_out"
  | "coming_soon";

export type QuotationStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "declined"
  | "expired"
  | "revised";

export type BookingStatus =
  | "pending_confirmation"
  | "confirmed"
  | "ticketed"
  | "cancellation_requested"
  | "cancelled"
  | "completed";

export interface AttractionItem {
  name: string;
  description: string;
  area?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string[];
  accommodation?: string;
}

export interface DestinationRecord {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string;
  hero_image_url: string;
  gallery_urls: string[];
  tagline: string;
  overview: string;
  best_time_to_visit: string;
  ideal_duration: string;
  currency_note: string;
  highlights: string[];
  attractions: AttractionItem[];
  suggested_itinerary: ItineraryDay[];
  is_popular: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface PackageRecord {
  id: string;
  slug: string;
  title: string;
  destination_id: string;
  destination_slug: string;
  destination_name: string;
  category: PackageCategory;
  duration_days: number;
  duration_nights: number;
  summary: string;
  description: string;
  price_amount: number | null;
  price_currency: string;
  is_price_verified: boolean;
  is_sample: boolean;
  inclusions: string[];
  exclusions: string[];
  image_url: string;
  gallery_urls: string[];
  travel_window_start: string | null;
  travel_window_end: string | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_published: boolean;
  itinerary: ItineraryDay[];
}

export interface JurisdictionProfile {
  id: string;
  province: ProvinceCode;
  display_name: string;
  legal_name: string;
  operating_trade_name: string;
  legal_entity_identifier: string | null;
  office_city: string;
  office_address: string | null;
  office_telephone: string | null;
  registration_authority: string | null;
  registration_number: string | null;
  registration_status: ComplianceStatus;
  individual_certification_status: ComplianceStatus;
  approval_date: string | null;
  expiry_date: string | null;
  authorized_services: string[];
  applicable_disclosures: string[];
  allow_enquiries: boolean;
  allow_promotional_site: boolean;
  allow_commercial_bookings: boolean;
  allow_live_payments: boolean;
  tico_registration_verified: boolean;
  tico_logo_authorized: boolean;
  kill_switch_active: boolean;
  compliance_notes: string | null;
  updated_at: string;
}

export interface EnquiryRecord {
  id: string;
  reference_code: string;
  enquiry_type: EnquiryType;
  status: EnquiryStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_province: CustomerProvinceCode;
  operating_province: ProvinceCode;
  destination_id: string | null;
  package_id: string | null;
  subject: string | null;
  travel_details: Record<string, unknown>;
  message: string | null;
  budget_range: string | null;
  traveller_count: number | null;
  departure_date: string | null;
  return_date: string | null;
  assigned_staff_id: string | null;
  internal_notes: string | null;
  privacy_consent: boolean;
  marketing_consent: boolean;
  compliance_snapshot: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface QuotationRecord {
  id: string;
  quotation_number: string;
  enquiry_id: string;
  operating_province: ProvinceCode;
  title: string;
  package_details: Record<string, unknown>;
  line_items: Array<{ label: string; quantity: number; unitPrice: number }>;
  subtotal_amount: number;
  taxes_amount: number;
  total_amount: number;
  currency: string;
  is_pricing_verified: boolean;
  valid_until: string | null;
  status: QuotationStatus;
  terms_and_conditions: string | null;
  sent_at: string | null;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  province: ProvinceCode | null;
  previous_state: Record<string, unknown> | null;
  new_state: Record<string, unknown> | null;
  created_at: string;
}

export interface TestimonialRecord {
  id: string;
  author_name: string;
  author_location: string | null;
  destination_label: string | null;
  rating: number | null;
  quote: string;
  is_verified: boolean;
  verification_source: string | null;
  is_sample: boolean;
  is_published: boolean;
}
