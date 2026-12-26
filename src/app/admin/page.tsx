import Link from "next/link";
import { ShieldCheck, AlertTriangle, ArrowRight } from "lucide-react";
import {
  getAdminOverviewStats,
  getGlobalComplianceState,
  getJurisdictionProfiles,
} from "@/lib/data/store";
import { getProviderRegistry } from "@/lib/booking/service";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, globalCompliance, jurisdictions] = await Promise.all([
    getAdminOverviewStats(),
    getGlobalComplianceState(),
    getJurisdictionProfiles(),
  ]);
  const providers = getProviderRegistry();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Operations Snapshot</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Dashboard Overview
        </h1>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Enquiries", value: stats.totalEnquiries, note: "Non-binding requests" },
          { label: "New Enquiries", value: stats.newEnquiries, note: "Awaiting staff review" },
          { label: "Pending Quotations", value: stats.pendingQuotations, note: "Draft or sent" },
          { label: "Confirmed Bookings", value: stats.confirmedBookings, note: "Phase 1 — Enquiry only" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-navy/10 bg-white p-5 shadow-card"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-navy">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Revenue & Destinations */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Verified Revenue Reporting
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-navy">
            {formatCurrency(stats.verifiedRevenueCad, "CAD")}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Only actual settled supplier transactions appear here. Online payments remain disabled in Phase 1.
          </p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Catalog &amp; Dispatch
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-navy">
            {stats.destinationCount} Destinations
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {stats.newsletterSubscribers} active CASL-consented newsletter subscribers.
          </p>
        </div>
      </div>

      {/* Compliance Posture */}
      <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-navy">
            Dual-Jurisdiction Compliance Posture
          </h2>
          <Link
            href="/admin/compliance"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:underline"
          >
            Manage Compliance <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-navy p-3.5 text-xs text-white">
          {globalCompliance.killSwitchActive ? (
            <AlertTriangle className="h-4 w-4 text-gold-light" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-turquoise" />
          )}
          <span>
            Global Compliance Kill Switch:{" "}
            <strong>{globalCompliance.killSwitchActive ? "ACTIVE (Fail-Closed)" : "Inactive"}</strong>{" "}
            · Phase: <strong>{globalCompliance.phase}</strong>
          </span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {jurisdictions.map((j) => (
            <div
              key={j.province}
              className="rounded-2xl border border-navy/10 bg-ivory p-4 text-xs"
            >
              <p className="font-serif text-base font-semibold text-navy">
                {j.display_name}
              </p>
              <p className="mt-1.5 text-slate-700">
                Agency Registration:{" "}
                <strong className="uppercase">{j.registration_status.replaceAll("_", " ")}</strong>
              </p>
              <p className="mt-1 text-slate-600">
                Individual Certification (distinct):{" "}
                <strong className="uppercase">
                  {j.individual_certification_status.replaceAll("_", " ")}
                </strong>
              </p>
              <p className="mt-1 text-slate-600">
                Commercial Bookings:{" "}
                <strong>{j.allow_commercial_bookings ? "Enabled" : "Blocked"}</strong> · TICO Logo:{" "}
                <strong>{j.tico_logo_authorized ? "Authorized" : "Prohibited"}</strong>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Phase 2 Live Booking Adapters */}
      <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card">
        <h2 className="font-serif text-xl font-semibold text-navy">
          Phase 2 Travel Inventory Adapters
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {providers.map((p) => (
            <div
              key={p.code}
              className="rounded-2xl border border-navy/10 bg-ivory/60 p-4 text-xs"
            >
              <p className="font-semibold text-navy">{p.displayName}</p>
              <p className="mt-1 text-slate-600">
                Environment: <strong className="uppercase">{p.environment}</strong>
              </p>
              <p className="mt-1 text-slate-600">
                Credentials:{" "}
                <strong>{p.isConfigured() ? "Present (requires agreement)" : "Not Configured"}</strong>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
