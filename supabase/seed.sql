-- ============================================================================
-- ALI TRAVELS & TOURS — seed.sql
-- Safe initial configuration & clearly marked sample portfolio metadata.
-- IMPORTANT: Zero fabricated registration numbers, phone numbers, emails,
-- addresses, live fares, or fake verified customer reviews.
-- ============================================================================

-- 1. Global site settings (fail-closed defaults)
insert into public.site_settings (key, value, description, is_public) values
  (
    'global_compliance',
    '{"kill_switch_active": true, "phase": "enquiry_only", "live_bookings_enabled": false, "payments_enabled": false, "business_status": "registration_pending"}'::jsonb,
    'Global compliance kill switch and phase gating.',
    true
  ),
  (
    'contact_placeholders',
    '{"phone_display": "[Business Telephone — To Be Confirmed]", "email_display": "[Business Email — To Be Confirmed]", "whatsapp_number": null, "calgary_address": "[Calgary Office Address — Pending Registration]", "ontario_address": "[Ontario Office Address — Planned Expansion, Pending TICO Approval]", "social_links": {"instagram": null, "facebook": null, "linkedin": null}}'::jsonb,
    'Configurable contact details. Update only with verified business contact info.',
    true
  ),
  (
    'legal_review_status',
    '{"requires_professional_review": true, "last_legal_review_date": null}'::jsonb,
    'Flags all legal documents as draft templates requiring qualified legal review.',
    true
  )
on conflict (key) do nothing;

-- 2. Business entities (pending registration — no fabricated legal IDs)
with ab_entity as (
  insert into public.business_entities (
    legal_name, operating_trade_name, legal_entity_identifier,
    entity_type, primary_province, registration_status, notes
  )
  values (
    'Ali Travels & Tours (Registration Pending)',
    'Ali Travels & Tours',
    null,
    'pending_registration',
    'AB',
    'not_started',
    'Proposed primary operating entity in Calgary, Alberta. Update with official legal name and identifier once registered.'
  )
  returning id
),
on_entity as (
  insert into public.business_entities (
    legal_name, operating_trade_name, legal_entity_identifier,
    entity_type, primary_province, registration_status, notes
  )
  values (
    'Ali Travels & Tours — Ontario Expansion (Planned)',
    'Ali Travels & Tours',
    null,
    'pending_registration',
    'ON',
    'not_started',
    'Planned Ontario expansion. Commercial selling remains disabled until applicable registration and TICO requirements are verified and approved.'
  )
  returning id
),
ab_loc as (
  insert into public.operating_locations (
    business_entity_id, location_name, province, city,
    office_address, postal_code, office_telephone, office_email, is_primary
  )
  select id, 'Calgary Proposed Operating Office', 'AB', 'Calgary',
    null, null, null, null, true
  from ab_entity
  returning id, business_entity_id
),
on_loc as (
  insert into public.operating_locations (
    business_entity_id, location_name, province, city,
    office_address, postal_code, office_telephone, office_email, is_primary
  )
  select id, 'Ontario Planned Office', 'ON', 'To Be Determined',
    null, null, null, null, false
  from on_entity
  returning id, business_entity_id
)
insert into public.jurisdiction_profiles (
  province, business_entity_id, operating_location_id, display_name,
  registration_authority, registration_number, registration_status,
  individual_certification_status, authorized_services, applicable_disclosures,
  allow_enquiries, allow_promotional_site, allow_commercial_bookings,
  allow_live_payments, tico_registration_verified, tico_logo_authorized,
  kill_switch_active, compliance_notes
)
select
  'AB', ab_loc.business_entity_id, ab_loc.id, 'Alberta (Calgary — Proposed Primary Office)',
  'Alberta Provincial & City of Calgary Municipal Authorities (Pending)',
  null, 'not_started', 'not_started',
  array['enquiry_intake'],
  array['Ali Travels & Tours is a new business with registration pending. Enquiries do not constitute confirmed travel bookings or payment obligations.'],
  true, true, false, false, false, false, true,
  'Keep commercial booking and payment flags disabled until required Alberta business registrations, municipal licensing, and supplier agreements are completed.'
from ab_loc
union all
select
  'ON', on_loc.business_entity_id, on_loc.id, 'Ontario (Planned Expansion — Subject to TICO)',
  'Travel Industry Council of Ontario (TICO) — Not Registered',
  null, 'not_started', 'not_started',
  array[]::text[],
  array['Planned Ontario expansion subject to applicable TICO registration and approval. Ali Travels & Tours is NOT currently TICO registered and does NOT sell travel services in Ontario.'],
  false, false, false, false, false, false, true,
  'Do not publish an Ontario commercial promotional site, display the TICO logo, or enable Ontario selling before agency registration is verified and approved. Individual TICO certification is tracked separately from travel agency registration.'
from on_loc
on conflict (province) do nothing;

-- 3. Supplier adapter stubs (disabled by default, sandbox only)
insert into public.suppliers (code, name, supplier_type, website_url, agreement_status, is_active, notes)
values
  ('amadeus', 'Amadeus GDS', 'gds', 'https://developers.amadeus.com', 'not_started', false, 'Phase 2 flight/hotel inventory adapter. Requires commercial agreement and API credentials.'),
  ('travelport', 'Travelport+', 'gds', 'https://www.travelport.com', 'not_started', false, 'Phase 2 flight/hotel inventory adapter. Requires commercial agreement and API credentials.')
on conflict (code) do nothing;
