"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export const CANADIAN_PROVINCES = [
  { code: "AB", label: "Alberta" },
  { code: "ON", label: "Ontario" },
  { code: "BC", label: "British Columbia" },
  { code: "SK", label: "Saskatchewan" },
  { code: "MB", label: "Manitoba" },
  { code: "QC", label: "Quebec" },
  { code: "NB", label: "New Brunswick" },
  { code: "NS", label: "Nova Scotia" },
  { code: "PE", label: "Prince Edward Island" },
  { code: "NL", label: "Newfoundland & Labrador" },
  { code: "YT", label: "Yukon" },
  { code: "NT", label: "Northwest Territories" },
  { code: "NU", label: "Nunavut" },
  { code: "INTL", label: "Outside Canada" },
];

export interface SharedContactState {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerProvince: string;
  operatingProvince: "AB" | "ON";
  privacyConsent: boolean;
  marketingConsent: boolean;
  website: string;
}

export const INITIAL_CONTACT_STATE: SharedContactState = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  customerProvince: "AB",
  operatingProvince: "AB",
  privacyConsent: false,
  marketingConsent: false,
  website: "",
};

export function EnquirySharedFields({
  state,
  onChange,
}: {
  state: SharedContactState;
  onChange: (patch: Partial<SharedContactState>) => void;
}) {
  return (
    <div className="space-y-4 border-t border-navy/10 pt-5">
      <h3 className="font-serif text-lg font-semibold text-navy">
        Contact &amp; Jurisdiction Details
      </h3>

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={state.website}
        onChange={(e) => onChange({ website: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-luxury" htmlFor="customerName">
            Full Name *
          </label>
          <input
            id="customerName"
            type="text"
            required
            className="input-luxury"
            placeholder="Your full name"
            value={state.customerName}
            onChange={(e) => onChange({ customerName: e.target.value })}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="customerEmail">
            Email Address *
          </label>
          <input
            id="customerEmail"
            type="email"
            required
            className="input-luxury"
            placeholder="you@example.com"
            value={state.customerEmail}
            onChange={(e) => onChange({ customerEmail: e.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label-luxury" htmlFor="customerPhone">
            Phone (Optional)
          </label>
          <input
            id="customerPhone"
            type="tel"
            className="input-luxury"
            placeholder="Optional callback number"
            value={state.customerPhone}
            onChange={(e) => onChange({ customerPhone: e.target.value })}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="customerProvince">
            Your Province
          </label>
          <select
            id="customerProvince"
            className="input-luxury"
            value={state.customerProvince}
            onChange={(e) => onChange({ customerProvince: e.target.value })}
          >
            {CANADIAN_PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-luxury" htmlFor="operatingProvince">
            Operating Office
          </label>
          <select
            id="operatingProvince"
            className="input-luxury"
            value={state.operatingProvince}
            onChange={(e) =>
              onChange({ operatingProvince: e.target.value as "AB" | "ON" })
            }
          >
            <option value="AB">Alberta (Calgary — Proposed)</option>
            <option value="ON">Ontario (Planned — Pending TICO)</option>
          </select>
        </div>
      </div>

      {state.operatingProvince === "ON" ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Compliance Notice:</strong> Ontario commercial operations are currently disabled pending applicable TICO registration and approval. Submissions routed to Ontario will be blocked server-side until approved.
          </p>
        </div>
      ) : null}

      <div className="rounded-xl bg-ivory p-3 text-[11px] text-slate-600">
        For your privacy, <strong>do not enter passport numbers, SIN, or payment card details</strong> in this initial enquiry.
      </div>

      <div className="space-y-2.5">
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-navy/85">
          <input
            type="checkbox"
            required
            checked={state.privacyConsent}
            onChange={(e) => onChange({ privacyConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-navy/30 accent-navy"
          />
          <span>
            I acknowledge the{" "}
            <Link href="/legal/privacy-policy" className="underline hover:text-gold-dark">
              Privacy Policy
            </Link>{" "}
            and understand this is a non-binding enquiry, not a confirmed booking. *
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={state.marketingConsent}
            onChange={(e) => onChange({ marketingConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-navy/30 accent-gold"
          />
          <span>
            (Optional) I give express CASL consent to receive travel updates from Ali Travels &amp; Tours. Unsubscribe anytime.
          </span>
        </label>
      </div>
    </div>
  );
}
