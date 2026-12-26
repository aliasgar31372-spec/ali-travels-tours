-- ============================================================================
-- ALI TRAVELS & TOURS — 0002_rls_policies.sql
-- Row Level Security (RLS) for all 22 tables
-- Separate permissions: public/anon, customer, staff, admin.
-- Service role bypasses RLS ONLY inside trusted server-side Route Handlers.
-- ============================================================================

-- Helper functions (SECURITY DEFINER with safe search_path)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('admin', 'staff'), false);
$$;

-- Check Supabase Auth MFA assurance level when enforced
create or replace function public.has_mfa_aal2()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

-- Auto-create customer profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS on ALL 22 tables
alter table public.profiles enable row level security;
alter table public.business_entities enable row level security;
alter table public.operating_locations enable row level security;
alter table public.jurisdiction_profiles enable row level security;
alter table public.compliance_approvals enable row level security;
alter table public.destinations enable row level security;
alter table public.packages enable row level security;
alter table public.package_itineraries enable row level security;
alter table public.customers enable row level security;
alter table public.enquiries enable row level security;
alter table public.quotations enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_passengers enable row level security;
alter table public.suppliers enable row level security;
alter table public.supplier_connections enable row level security;
alter table public.booking_transactions enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.testimonials enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

-- 1. profiles
create policy "profiles_self_select" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "profiles_self_update_safe" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. business_entities
create policy "business_entities_staff_read" on public.business_entities
  for select using (public.is_staff());
create policy "business_entities_admin_write" on public.business_entities
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. operating_locations
create policy "operating_locations_staff_read" on public.operating_locations
  for select using (public.is_staff());
create policy "operating_locations_admin_write" on public.operating_locations
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. jurisdiction_profiles (public sees sanitized disclosures via server API; staff/admin manage)
create policy "jurisdiction_profiles_public_read" on public.jurisdiction_profiles
  for select using (true);
create policy "jurisdiction_profiles_admin_write" on public.jurisdiction_profiles
  for update using (public.is_admin()) with check (public.is_admin());
create policy "jurisdiction_profiles_admin_insert" on public.jurisdiction_profiles
  for insert with check (public.is_admin());

-- 5. compliance_approvals (append-only for staff/admin review)
create policy "compliance_approvals_staff_read" on public.compliance_approvals
  for select using (public.is_staff());
create policy "compliance_approvals_admin_insert" on public.compliance_approvals
  for insert with check (public.is_admin());

-- 6. destinations
create policy "destinations_public_read" on public.destinations
  for select using (is_published = true or public.is_staff());
create policy "destinations_staff_write" on public.destinations
  for all using (public.is_staff()) with check (public.is_staff());

-- 7. packages
create policy "packages_public_read" on public.packages
  for select using (is_published = true or public.is_staff());
create policy "packages_staff_write" on public.packages
  for all using (public.is_staff()) with check (public.is_staff());

-- 8. package_itineraries
create policy "itineraries_public_read" on public.package_itineraries
  for select using (
    exists (
      select 1 from public.packages p
      where p.id = package_itineraries.package_id
        and (p.is_published = true or public.is_staff())
    )
  );
create policy "itineraries_staff_write" on public.package_itineraries
  for all using (public.is_staff()) with check (public.is_staff());

-- 9. customers
create policy "customers_self_read" on public.customers
  for select using (profile_id = auth.uid() or public.is_staff());
create policy "customers_staff_write" on public.customers
  for all using (public.is_staff()) with check (public.is_staff());

-- 10. enquiries (public submissions go through validated server API route; direct anon insert blocked unless privacy_consent = true)
create policy "enquiries_staff_all" on public.enquiries
  for all using (public.is_staff()) with check (public.is_staff());
create policy "enquiries_customer_self_read" on public.enquiries
  for select using (
    exists (
      select 1 from public.customers c
      where c.id = enquiries.customer_id and c.profile_id = auth.uid()
    )
  );

-- 11. quotations
create policy "quotations_staff_all" on public.quotations
  for all using (public.is_staff()) with check (public.is_staff());
create policy "quotations_customer_self_read" on public.quotations
  for select using (
    status in ('sent', 'accepted', 'declined', 'expired')
    and exists (
      select 1 from public.customers c
      where c.id = quotations.customer_id and c.profile_id = auth.uid()
    )
  );

-- 12. bookings
create policy "bookings_staff_all" on public.bookings
  for all using (public.is_staff()) with check (public.is_staff());
create policy "bookings_customer_self_read" on public.bookings
  for select using (
    exists (
      select 1 from public.customers c
      where c.id = bookings.customer_id and c.profile_id = auth.uid()
    )
  );

-- 13. booking_passengers
create policy "booking_passengers_staff_all" on public.booking_passengers
  for all using (public.is_staff()) with check (public.is_staff());
create policy "booking_passengers_customer_read" on public.booking_passengers
  for select using (
    exists (
      select 1 from public.bookings b
      join public.customers c on c.id = b.customer_id
      where b.id = booking_passengers.booking_id and c.profile_id = auth.uid()
    )
  );

-- 14. suppliers
create policy "suppliers_admin_all" on public.suppliers
  for all using (public.is_admin()) with check (public.is_admin());
create policy "suppliers_staff_read" on public.suppliers
  for select using (public.is_staff());

-- 15. supplier_connections
create policy "supplier_connections_admin_all" on public.supplier_connections
  for all using (public.is_admin()) with check (public.is_admin());

-- 16. booking_transactions
create policy "booking_transactions_staff_read" on public.booking_transactions
  for select using (public.is_staff());
create policy "booking_transactions_admin_insert" on public.booking_transactions
  for insert with check (public.is_admin());

-- 17. payments
create policy "payments_staff_read" on public.payments
  for select using (public.is_staff());
create policy "payments_admin_write" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());
create policy "payments_customer_self_read" on public.payments
  for select using (
    exists (
      select 1 from public.customers c
      where c.id = payments.customer_id and c.profile_id = auth.uid()
    )
  );

-- 18. refunds
create policy "refunds_staff_read" on public.refunds
  for select using (public.is_staff());
create policy "refunds_admin_write" on public.refunds
  for all using (public.is_admin()) with check (public.is_admin());

-- 19. testimonials (only published verified reviews shown to public)
create policy "testimonials_public_read" on public.testimonials
  for select using ((is_published = true and is_verified = true and is_sample = false) or public.is_staff());
create policy "testimonials_staff_write" on public.testimonials
  for all using (public.is_staff()) with check (public.is_staff());

-- 20. newsletter_subscribers (handled via server API to avoid leaking emails)
create policy "newsletter_staff_read" on public.newsletter_subscribers
  for select using (public.is_staff());
create policy "newsletter_admin_write" on public.newsletter_subscribers
  for all using (public.is_admin()) with check (public.is_admin());

-- 21. site_settings
create policy "site_settings_public_read" on public.site_settings
  for select using (is_public = true or public.is_staff());
create policy "site_settings_admin_write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- 22. audit_logs (STRICTLY APPEND-ONLY: no UPDATE or DELETE policies)
create policy "audit_logs_admin_read" on public.audit_logs
  for select using (public.is_admin());
create policy "audit_logs_staff_insert" on public.audit_logs
  for insert with check (public.is_staff());
