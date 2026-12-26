-- ============================================================================
-- ALI TRAVELS & TOURS — 0001_initial_schema.sql
-- Normalized PostgreSQL Schema (22 Tables) for Supabase
-- Includes: PKs, FKs, indexes, CHECK constraints, timestamps, audit triggers
-- Compliance posture: Zero fabricated registration numbers or live claims.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper: updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================================
-- 1. profiles (linked to auth.users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  operating_province text check (operating_province in ('AB', 'ON')),
  mfa_required boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ============================================================================
-- 2. business_entities
-- ============================================================================
create table if not exists public.business_entities (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  operating_trade_name text not null default 'Ali Travels & Tours',
  legal_entity_identifier text,
  entity_type text not null default 'pending_registration'
    check (entity_type in ('pending_registration', 'sole_proprietorship', 'partnership', 'corporation', 'other')),
  primary_province text not null check (primary_province in ('AB', 'ON')),
  registration_status text not null default 'not_started'
    check (registration_status in ('not_started', 'application_in_progress', 'under_review', 'approved', 'suspended', 'expired')),
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ============================================================================
-- 3. operating_locations
-- ============================================================================
create table if not exists public.operating_locations (
  id uuid primary key default gen_random_uuid(),
  business_entity_id uuid not null references public.business_entities(id) on delete restrict,
  location_name text not null,
  province text not null check (province in ('AB', 'ON')),
  city text not null,
  office_address text,
  postal_code text,
  office_telephone text,
  office_email text,
  is_primary boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_operating_locations_province on public.operating_locations(province);
create index if not exists idx_operating_locations_entity on public.operating_locations(business_entity_id);

-- ============================================================================
-- 4. jurisdiction_profiles
-- ============================================================================
create table if not exists public.jurisdiction_profiles (
  id uuid primary key default gen_random_uuid(),
  province text not null unique check (province in ('AB', 'ON')),
  business_entity_id uuid not null references public.business_entities(id) on delete restrict,
  operating_location_id uuid references public.operating_locations(id) on delete set null,
  display_name text not null,
  registration_authority text,
  registration_number text, -- NEVER fabricate; remain null until officially verified
  registration_status text not null default 'not_started'
    check (registration_status in ('not_started', 'application_in_progress', 'under_review', 'approved', 'suspended', 'expired')),
  individual_certification_status text not null default 'not_started'
    check (individual_certification_status in ('not_started', 'application_in_progress', 'under_review', 'approved', 'suspended', 'expired')),
  -- Note: Individual TICO certification is legally distinct from travel agency registration.
  approval_date date,
  expiry_date date,
  authorized_services text[] not null default array[]::text[],
  applicable_disclosures text[] not null default array[]::text[],
  allow_enquiries boolean not null default true,
  allow_promotional_site boolean not null default false,
  allow_commercial_bookings boolean not null default false,
  allow_live_payments boolean not null default false,
  tico_registration_verified boolean not null default false,
  tico_logo_authorized boolean not null default false,
  kill_switch_active boolean not null default true,
  compliance_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint chk_on_tico_approval check (
    not (allow_commercial_bookings = true and province = 'ON' and (registration_status <> 'approved' or tico_registration_verified = false))
  ),
  constraint chk_tico_logo_requires_verified check (
    not (tico_logo_authorized = true and (registration_status <> 'approved' or tico_registration_verified = false))
  ),
  constraint chk_expiry_after_approval check (
    approval_date is null or expiry_date is null or expiry_date >= approval_date
  )
);

-- ============================================================================
-- 5. compliance_approvals
-- ============================================================================
create table if not exists public.compliance_approvals (
  id uuid primary key default gen_random_uuid(),
  jurisdiction_profile_id uuid not null references public.jurisdiction_profiles(id) on delete cascade,
  province text not null check (province in ('AB', 'ON')),
  approval_scope text not null
    check (approval_scope in ('agency_registration', 'individual_certification', 'municipal_licence', 'promotional_website', 'commercial_booking', 'payment_collection', 'tico_logo_display')),
  previous_status text check (previous_status in ('not_started', 'application_in_progress', 'under_review', 'approved', 'suspended', 'expired')),
  new_status text not null check (new_status in ('not_started', 'application_in_progress', 'under_review', 'approved', 'suspended', 'expired')),
  authority_name text,
  reference_number text, -- Official verified reference only
  evidence_document_url text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  effective_date date,
  expiry_date date,
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_compliance_approvals_jurisdiction on public.compliance_approvals(jurisdiction_profile_id, created_at desc);

-- ============================================================================
-- 6. destinations
-- ============================================================================
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country text not null,
  region text not null,
  hero_image_url text,
  gallery_urls text[] not null default array[]::text[],
  tagline text not null,
  overview text not null,
  best_time_to_visit text,
  ideal_duration text,
  currency_note text,
  highlights text[] not null default array[]::text[],
  attractions jsonb not null default '[]'::jsonb,
  suggested_itinerary jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_destinations_slug on public.destinations(slug);
create index if not exists idx_destinations_published on public.destinations(is_published, sort_order);

-- ============================================================================
-- 7. packages
-- ============================================================================
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  destination_id uuid not null references public.destinations(id) on delete restrict,
  category text not null check (category in (
    'family', 'honeymoon', 'luxury', 'adventure', 'group', 'cultural', 'customized'
  )),
  duration_days integer not null check (duration_days > 0 and duration_days <= 90),
  duration_nights integer not null check (duration_nights >= 0 and duration_nights <= 90),
  summary text not null,
  description text not null,
  price_amount numeric(12, 2) check (price_amount is null or price_amount >= 0),
  price_currency text not null default 'CAD' check (char_length(price_currency) = 3),
  is_price_verified boolean not null default false,
  is_sample boolean not null default true, -- Clearly distinguishes sample portfolio items
  inclusions text[] not null default array[]::text[],
  exclusions text[] not null default array[]::text[],
  image_url text,
  gallery_urls text[] not null default array[]::text[],
  travel_window_start date,
  travel_window_end date,
  availability_status text not null default 'enquiry_only'
    check (availability_status in ('enquiry_only', 'available', 'limited', 'sold_out', 'coming_soon')),
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_packages_destination on public.packages(destination_id);
create index if not exists idx_packages_category on public.packages(category);
create index if not exists idx_packages_featured on public.packages(is_featured, is_published);

-- ============================================================================
-- 8. package_itineraries
-- ============================================================================
create table if not exists public.package_itineraries (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  day_number integer not null check (day_number > 0),
  title text not null,
  description text not null,
  meals_included text[] not null default array[]::text[],
  accommodation_note text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (package_id, day_number)
);

create index if not exists idx_package_itineraries_package on public.package_itineraries(package_id, day_number);

-- ============================================================================
-- 9. customers
-- NOTE: Do NOT store passport numbers, SIN, or payment card details here.
-- ============================================================================
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text,
  province text check (province in ('AB', 'ON', 'BC', 'SK', 'MB', 'QC', 'NB', 'NS', 'PE', 'NL', 'YT', 'NT', 'NU', 'INTL')),
  city text,
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  privacy_consent_at timestamptz,
  preferred_contact_method text default 'email' check (preferred_contact_method in ('email', 'phone', 'whatsapp')),
  notes text,
  retention_until date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_customers_email on public.customers(email);
create index if not exists idx_customers_province on public.customers(province);

-- ============================================================================
-- 10. enquiries
-- ============================================================================
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  enquiry_type text not null check (enquiry_type in ('flight', 'hotel', 'package', 'custom_holiday', 'contact')),
  status text not null default 'new' check (status in (
    'new', 'in_review', 'quoted', 'awaiting_customer', 'confirmed', 'closed_won', 'closed_lost', 'cancelled'
  )),
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  customer_province text not null default 'AB' check (customer_province in ('AB', 'ON', 'BC', 'SK', 'MB', 'QC', 'NB', 'NS', 'PE', 'NL', 'YT', 'NT', 'NU', 'INTL')),
  operating_province text not null default 'AB' check (operating_province in ('AB', 'ON')),
  destination_id uuid references public.destinations(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  subject text,
  travel_details jsonb not null default '{}'::jsonb,
  message text,
  budget_range text,
  traveller_count integer check (traveller_count is null or (traveller_count >= 1 and traveller_count <= 50)),
  departure_date date,
  return_date date,
  assigned_staff_id uuid references public.profiles(id) on delete set null,
  internal_notes text,
  privacy_consent boolean not null default false,
  marketing_consent boolean not null default false,
  source_channel text default 'website',
  compliance_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_reference on public.enquiries(reference_code);
create index if not exists idx_enquiries_status on public.enquiries(status, created_at desc);
create index if not exists idx_enquiries_type on public.enquiries(enquiry_type);
create index if not exists idx_enquiries_province on public.enquiries(operating_province, customer_province);
create index if not exists idx_enquiries_customer_email on public.enquiries(customer_email);

-- ============================================================================
-- 11. quotations
-- ============================================================================
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text not null unique,
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  prepared_by uuid references public.profiles(id) on delete set null,
  operating_province text not null default 'AB' check (operating_province in ('AB', 'ON')),
  title text not null,
  package_details jsonb not null default '{}'::jsonb,
  line_items jsonb not null default '[]'::jsonb,
  subtotal_amount numeric(12, 2) not null default 0 check (subtotal_amount >= 0),
  taxes_amount numeric(12, 2) not null default 0 check (taxes_amount >= 0),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  currency text not null default 'CAD' check (char_length(currency) = 3),
  is_pricing_verified boolean not null default false,
  valid_until date,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined', 'expired', 'revised')),
  terms_and_conditions text,
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_quotations_enquiry on public.quotations(enquiry_id);
create index if not exists idx_quotations_status on public.quotations(status);

-- ============================================================================
-- 12. suppliers
-- ============================================================================
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  supplier_type text not null check (supplier_type in ('gds', 'flight_aggregator', 'hotel_bedbank', 'tour_operator', 'cruise_line', 'insurance', 'other')),
  website_url text,
  agreement_status text not null default 'not_started' check (agreement_status in ('not_started', 'in_negotiation', 'active', 'suspended', 'terminated')),
  is_active boolean not null default false,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ============================================================================
-- 13. supplier_connections
-- NOTE: Store ONLY env var reference names or encrypted secret vault refs — never plaintext API keys.
-- ============================================================================
create table if not exists public.supplier_connections (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  environment text not null default 'sandbox' check (environment in ('sandbox', 'production')),
  endpoint_base_url text,
  credential_env_prefix text,
  operating_province text check (operating_province in ('AB', 'ON')),
  is_verified boolean not null default false,
  is_enabled boolean not null default false,
  last_health_check_at timestamptz,
  last_health_status text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (supplier_id, environment, operating_province)
);

-- ============================================================================
-- 14. bookings
-- ============================================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  supplier_confirmation_ref text,
  operating_province text not null check (operating_province in ('AB', 'ON')),
  booking_type text not null check (booking_type in ('flight', 'hotel', 'package', 'custom_holiday')),
  status text not null default 'pending_confirmation'
    check (status in ('pending_confirmation', 'confirmed', 'ticketed', 'cancellation_requested', 'cancelled', 'completed')),
  cancellation_status text not null default 'none'
    check (cancellation_status in ('none', 'requested', 'in_progress', 'cancelled', 'rejected')),
  refund_status text not null default 'none'
    check (refund_status in ('none', 'pending', 'partially_refunded', 'refunded', 'denied')),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  currency text not null default 'CAD' check (char_length(currency) = 3),
  booking_details jsonb not null default '{}'::jsonb,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_bookings_reference on public.bookings(booking_reference);
create index if not exists idx_bookings_status on public.bookings(status, created_at desc);
create index if not exists idx_bookings_customer on public.bookings(customer_id);

-- ============================================================================
-- 15. booking_passengers
-- NOTE: Populated ONLY for confirmed/active booking phase — never initial enquiries.
-- Do not store unencrypted passport/ID numbers in plaintext columns.
-- ============================================================================
create table if not exists public.booking_passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  passenger_type text not null check (passenger_type in ('adult', 'child', 'infant')),
  first_name text not null,
  last_name text not null,
  date_of_birth date,
  special_assistance text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_booking_passengers_booking on public.booking_passengers(booking_id);

-- ============================================================================
-- 16. booking_transactions
-- ============================================================================
create table if not exists public.booking_transactions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  supplier_connection_id uuid references public.supplier_connections(id) on delete set null,
  transaction_type text not null check (transaction_type in ('search', 'price_check', 'reserve', 'confirm', 'cancel', 'refund', 'webhook')),
  idempotency_key text not null unique,
  status text not null check (status in ('pending', 'succeeded', 'failed', 'blocked')),
  provider_reference text,
  request_summary jsonb not null default '{}'::jsonb,
  response_summary jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_booking_transactions_booking on public.booking_transactions(booking_id, created_at desc);

-- ============================================================================
-- 17. payments (NO raw card numbers or CVV ever stored)
-- ============================================================================
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  provider text not null default 'stripe' check (provider in ('stripe', 'other')),
  provider_session_id text unique,
  provider_payment_intent_id text unique,
  idempotency_key text not null unique,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'CAD' check (char_length(currency) = 3),
  status text not null default 'pending' check (status in ('pending', 'processing', 'succeeded', 'failed', 'cancelled', 'partially_refunded', 'refunded')),
  operating_province text not null check (operating_province in ('AB', 'ON')),
  metadata jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_payments_booking on public.payments(booking_id);
create index if not exists idx_payments_status on public.payments(status);

-- ============================================================================
-- 18. refunds
-- ============================================================================
create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  booking_id uuid references public.bookings(id) on delete set null,
  provider_refund_id text unique,
  idempotency_key text not null unique,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'CAD' check (char_length(currency) = 3),
  reason text,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'cancelled')),
  initiated_by uuid references public.profiles(id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_refunds_payment on public.refunds(payment_id);

-- ============================================================================
-- 19. testimonials (strictly separate verified vs sample items)
-- ============================================================================
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_location text,
  destination_label text,
  rating integer check (rating is null or (rating >= 1 and rating <= 5)),
  quote text not null,
  is_verified boolean not null default false,
  verification_source text,
  is_sample boolean not null default true,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint chk_published_verified_or_sample check (
    not (is_verified = true and is_sample = true)
  )
);

-- ============================================================================
-- 20. newsletter_subscribers (CASL express consent & unsubscribe token)
-- ============================================================================
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  province text check (province in ('AB', 'ON', 'BC', 'SK', 'MB', 'QC', 'NB', 'NS', 'PE', 'NL', 'YT', 'NT', 'NU', 'INTL')),
  consent_given boolean not null default false,
  consent_source text not null default 'website_footer',
  consent_text text not null,
  consent_timestamp timestamptz not null default timezone('utc', now()),
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_newsletter_status on public.newsletter_subscribers(status);

-- ============================================================================
-- 21. site_settings (includes global compliance kill switch)
-- ============================================================================
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text,
  is_public boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- ============================================================================
-- 22. audit_logs (append-only compliance & admin audit trail)
-- ============================================================================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  province text check (province is null or province in ('AB', 'ON')),
  previous_state jsonb,
  new_state jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_entity on public.audit_logs(entity_type, entity_id);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

-- ============================================================================
-- Attach updated_at triggers
-- ============================================================================
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'business_entities', 'operating_locations', 'jurisdiction_profiles',
    'destinations', 'packages', 'customers', 'enquiries', 'quotations',
    'suppliers', 'supplier_connections', 'bookings', 'booking_passengers',
    'payments', 'refunds', 'testimonials', 'newsletter_subscribers'
  ]
  loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end $$;
