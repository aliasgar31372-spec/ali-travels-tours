import { ShieldCheck, AlertTriangle } from "lucide-react";
import {
  getGlobalComplianceState,
  getJurisdictionProfiles,
} from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function AdminCompliancePage() {
  const [globalState, profiles] = await Promise.all([
    getGlobalComplianceState(),
    getJurisdictionProfiles(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Regulatory Controls</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Dual-Jurisdiction Compliance Engine
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Server-enforced compliance configuration for Alberta and Ontario. Mutations go through authenticated `PATCH /api/compliance` and are appended to `audit_logs`.
        </p>
      </div>

      {/* Global Kill Switch */}
      <div className="rounded-3xl border border-navy/10 bg-navy p-6 text-white shadow-card">
        <div className="flex items-start gap-3">
          {globalState.killSwitchActive ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 text-gold-light" />
          ) : (
            <ShieldCheck className="mt-0.5 h-5 w-5 text-turquoise" />
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-light">
              Global Compliance Kill Switch
            </p>
            <p className="mt-1 font-serif text-xl font-semibold">
              {globalState.killSwitchActive ? "ACTIVE — Commercial Operations Locked" : "Inactive"}
            </p>
            <p className="mt-1.5 text-xs text-ivory/75">
              Controlled by both `COMPLIANCE_GLOBAL_KILL_SWITCH` environment variable and `site_settings.global_compliance`. When active, all live booking and payment endpoints fail closed (`403`).
            </p>
          </div>
        </div>
      </div>

      {/* Jurisdiction Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {profiles.map((j) => (
          <article
            key={j.province}
            className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-navy px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                {j.province}
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                {j.registration_status.replaceAll("_", " ")}
              </span>
            </div>

            <h2 className="mt-3 font-serif text-xl font-semibold text-navy">
              {j.display_name}
            </h2>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Legal Entity</dt>
                <dd className="text-right font-medium text-navy">{j.legal_name}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Registration Authority</dt>
                <dd className="text-right font-medium text-navy">{j.registration_authority || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Registration Number</dt>
                <dd className="text-right font-mono text-navy">{j.registration_number || "Not Issued"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Individual Certification</dt>
                <dd className="text-right font-medium capitalize text-navy">
                  {j.individual_certification_status.replaceAll("_", " ")}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Enquiries Enabled</dt>
                <dd className="font-semibold text-navy">{j.allow_enquiries ? "Yes" : "Disabled"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Promotional Site</dt>
                <dd className="font-semibold text-navy">{j.allow_promotional_site ? "Yes" : "Disabled"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-navy/5 pb-2">
                <dt className="text-slate-500">Commercial Bookings</dt>
                <dd className="font-semibold text-navy">{j.allow_commercial_bookings ? "Enabled" : "Blocked"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">TICO Logo Authorized</dt>
                <dd className="font-semibold text-navy">{j.tico_logo_authorized ? "Yes" : "Prohibited"}</dd>
              </div>
            </dl>

            <p className="mt-4 rounded-xl bg-ivory p-3 text-[11px] leading-relaxed text-slate-600">
              {j.compliance_notes}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
