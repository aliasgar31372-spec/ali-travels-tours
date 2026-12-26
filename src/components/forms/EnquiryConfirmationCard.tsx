"use client";

import Link from "next/link";
import { CheckCircle2, Info } from "lucide-react";

export function EnquiryConfirmationCard({
  referenceCode,
  notice,
  complianceNote,
  onReset,
}: {
  referenceCode: string;
  notice: string;
  complianceNote?: string;
  onReset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-turquoise/40 bg-white p-8 shadow-card">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-turquoise-soft text-turquoise-dark">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-serif text-2xl font-semibold text-navy">
        Enquiry Received
      </h3>
      <p className="mt-2 text-sm text-slate-600">{notice}</p>

      <div className="mt-5 rounded-2xl border border-gold/50 bg-gold-soft/60 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Your Reference Code
        </p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-navy">
          {referenceCode}
        </p>
      </div>

      {complianceNote ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-ivory p-3.5 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
          <span>{complianceNote}</span>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/track-enquiry" className="btn-primary text-xs">
          Track Enquiry Status
        </Link>
        <button type="button" onClick={onReset} className="btn-outline text-xs">
          Submit Another Enquiry
        </button>
      </div>
    </div>
  );
}
