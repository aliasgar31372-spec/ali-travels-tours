# ALI TRAVELS & TOURS — Full-Stack Travel Agency Platform

> **Tagline:** *Your Journey, Our Passion.*  
> **Business Status:** New business — **registration pending**.  
> **Operating Jurisdictions:** Alberta, Canada (proposed primary office: Calgary) · Ontario, Canada (planned expansion, subject to applicable TICO registration and approval).  
> **Important:** Ali Travels & Tours is **not** currently TICO registered, licensed, certified, insured, or accredited. Do not deploy commercial Ontario selling functionality or display TICO logos before verified approval.

---

## 1. Project Architecture

Built with **Next.js 15 (App Router)**, **TypeScript (strict)**, **Tailwind CSS**, **Zod**, **Supabase (PostgreSQL + Auth + RLS + MFA)**, **Resend**, **Stripe** (prepared hosted checkout + idempotent webhooks), and **Vitest**.

```text
ali-travels-tours/
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql   # All 22 normalized tables, constraints, indexes, triggers
│   │   └── 0002_rls_policies.sql     # Strict RLS for public, customer, staff, admin + append-only audit_logs
│   └── seed.sql                      # Safe AB/ON fail-closed profiles & supplier stubs (zero fabricated data)
├── src/
│   ├── middleware.ts                 # Optional password-protected private preview gate
│   ├── types/database.ts             # Shared TypeScript domain & database types
│   ├── lib/
│   │   ├── compliance/               # Dual-jurisdiction engine, kill switch, TICO applicability evaluator
│   │   ├── booking/                  # Phase 2 GDS adapter interfaces (Amadeus & Travelport+ skeletons)
│   │   ├── payments/                 # Stripe hosted checkout & signature-verified idempotent webhooks
│   │   ├── email/                    # Resend sender & branded HTML templates + confirmation hard guard
│   │   ├── security/                 # Sliding-window rate limiter, CSRF/origin check, HMAC preview gate
│   │   ├── validation/               # Zod schemas + forbidden sensitive-field guard (no passport/card/CVV)
│   │   ├── supabase/                 # SSR & server-only admin clients
│   │   ├── auth/                     # Server-side RBAC + MFA (AAL2) session checks
│   │   └── data/                     # 13 destinations, 7-category sample packages, 7 legal drafts, store
│   ├── components/                   # BrandLogo SVG, Header, Footer, Search, Forms, Newsletter, Badges
│   └── app/
│       ├── page.tsx                  # Luxury editorial Home page
│       ├── destinations/             # Index & dynamic [slug] pages for all 13 destinations
│       ├── packages/                 # 7 categories + dynamic [slug] pages with Sample Portfolio badges
│       ├── flights/                  # One-way, return & multi-city flight enquiry UI
│       ├── hotels/                   # Hotel enquiry UI
│       ├── custom-planner/           # Bespoke holiday planner enquiry UI
│       ├── track-enquiry/            # Customer enquiry status tracker (ref + email)
│       ├── about/                    # Brand story, values, and pre-registration transparency
│       ├── contact/                  # Contact form & configurable placeholder business info
│       ├── legal/[slug]/             # 7 editable legal policy drafts (marked Requires Professional Review)
│       ├── preview-access/           # Optional private preview password gate page
│       ├── admin/                    # Private admin portal (Overview, Enquiries, Quotations, Compliance, Audit Logs, Content, Bookings, Customers, MFA Login)
│       └── api/                      # REST endpoints (health, enquiries, track, newsletter, compliance, webhooks/stripe, admin/*)
└── tests/                            # Vitest suite (compliance, validation, adapters, emails, security)
```

---

## 2. Installation

Requires **Node.js >= 20 LTS**.

```bash
npm install
```

Copy `.env.example` to `.env.local` and configure only the keys you own:

```bash
cp .env.example .env.local
```

Start the local development server:

```bash
npm run dev
```

---

## 3. Environment Setup

All secrets remain strictly server-side. Only `NEXT_PUBLIC_*` variables are exposed to client bundles.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL for SEO, sitemap, and CSRF checks |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Trusted admin API client (never expose) |
| `RESEND_API_KEY` | **Server-only** | Transactional email dispatch |
| `RESEND_FROM_EMAIL` | **Server-only** | Verified sender address |
| `ADMIN_NOTIFICATION_EMAIL` | **Server-only** | Recipient for new enquiry alerts |
| `STRIPE_SECRET_KEY` | **Server-only** | Future Phase 2 hosted checkout |
| `STRIPE_WEBHOOK_SECRET` | **Server-only** | Webhook signature verification |
| `TRAVEL_PROVIDER_ENV` | **Server-only** | `sandbox` (default) or `production` |
| `AMADEUS_CLIENT_ID` / `AMADEUS_CLIENT_SECRET` | **Server-only** | Phase 2 Amadeus GDS adapter |
| `TRAVELPORT_API_KEY` / `TRAVELPORT_API_SECRET` | **Server-only** | Phase 2 Travelport+ adapter |
| `SITE_ACCESS_PASSWORD` | **Server-only** | Enables password-protected private preview gate |
| `SITE_ACCESS_COOKIE_SECRET` | **Server-only** | HMAC secret for signing preview gate cookies |
| `COMPLIANCE_GLOBAL_KILL_SWITCH` | **Server-only** | Defaults fail-closed (`true`); blocks all commercial transactions |
| `REQUIRE_ADMIN_MFA` | **Server-only** | Requires Supabase Auth TOTP `aal2` for admin/staff routes |
| `APP_ENV` | Server/Build | `development` / `staging` / `production` (non-prod sets `robots: disallow`) |

---

## 4. Database Setup (Supabase PostgreSQL)

1. Create a Supabase project.
2. Execute `supabase/migrations/0001_initial_schema.sql` to create all **22 normalized tables**:
   `profiles`, `business_entities`, `operating_locations`, `jurisdiction_profiles`, `compliance_approvals`, `destinations`, `packages`, `package_itineraries`, `customers`, `enquiries`, `quotations`, `bookings`, `booking_passengers`, `suppliers`, `supplier_connections`, `booking_transactions`, `payments`, `refunds`, `testimonials`, `newsletter_subscribers`, `site_settings`, and `audit_logs`.
3. Execute `supabase/migrations/0002_rls_policies.sql` to enforce Row Level Security on every table (including append-only `audit_logs` and public-read restrictions).
4. Execute `supabase/seed.sql` to initialize fail-closed Alberta & Ontario operating profiles and disabled supplier adapter stubs.

---

## 5. Authentication & MFA

- Administrator and staff access is enforced server-side in `src/lib/auth/session.ts` via Supabase Auth.
- `/admin/login` supports password authentication followed by **TOTP Multi-Factor Authentication (`AAL2`)** challenge/verification.
- Promote your first administrator safely inside Supabase SQL Editor:
  ```sql
  update public.profiles set role = 'admin', mfa_required = true where email = 'your-email@example.com';
  ```
- Without Supabase configured, all admin mutation endpoints fail closed with `503`.

---

## 6. Dual-Jurisdiction Compliance Engine

The engine (`src/lib/compliance/engine.ts`) enforces strict server-side gating for **Alberta (`AB`)** and **Ontario (`ON`)**:

- **Statuses:** `not_started`, `application_in_progress`, `under_review`, `approved`, `suspended`, `expired`.
- **Distinct Tracking:** Individual TICO certification (`individual_certification_status`) is tracked separately from travel agency registration (`registration_status`).
- **Global & Per-Jurisdiction Kill Switches:** Fail closed by default. If `COMPLIANCE_GLOBAL_KILL_SWITCH` is unset or `true`, commercial bookings and payments are blocked everywhere.
- **Nuanced TICO Applicability:** When an Alberta operating office receives an Ontario customer enquiry, the system flags it for compliance review rather than blindly assuming TICO automatically applies or does not apply.
- **TICO Logo & Claims:** Blocked server-side unless agency registration is `approved`, unexpired, verified (`tico_registration_verified = true`), and explicitly authorized (`tico_logo_authorized = true`).
- **Audit Trail:** Every compliance mutation writes an immutable entry to `audit_logs`.

---

## 7. Two-Phase Booking & Payment Architecture

- **Phase 1 (Active):** Non-binding Flight, Hotel, Package, Custom Holiday, and Contact enquiries with reference code generation, customer tracking (`/track-enquiry`), Resend acknowledgement emails (never booking confirmations), and quotation records.
- **Phase 2 (Prepared):** `TravelBookingProvider` interface with `AmadeusAdapter` and `TravelportAdapter` skeletons. Both strictly fail closed and **never fabricate live inventory**.
- **Payments (Prepared):** `src/lib/payments/stripe.ts` prepares Stripe Hosted Checkout (zero raw card/CVV storage) and signature-verified idempotent webhook processing (`POST /api/webhooks/stripe`).

---

## 8. Testing & Verification

Run all verification checks:

```bash
npm run typecheck   # TypeScript strict checks
npm run lint        # ESLint
npm test            # Vitest automated unit & compliance tests
npm run build       # Next.js production build
```

---

## 9. Vercel Deployment Checklist

1. Connect the GitHub repository to Vercel.
2. Configure **separate** Preview (`staging`) and Production environment variables in Vercel.
3. For pre-approval Ontario development/preview deployments:
   - Keep `APP_ENV=staging` (keeps `robots.txt` set to `Disallow: /`).
   - Set `SITE_ACCESS_PASSWORD` and `SITE_ACCESS_COOKIE_SECRET` (keeps the preview password-protected).
   - Keep `COMPLIANCE_GLOBAL_KILL_SWITCH=true`.
4. Do **not** activate commercial bookings, live payments, or Ontario promotional publishing merely because deployment succeeds — require verified regulatory registrations, legal counsel review of all 7 draft policies, and active supplier agreements first.
