"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";
import { formatDateDisplay } from "@/lib/utils";

interface TrackedEnquiry {
  referenceCode: string;
  enquiryType: string;
  status: string;
  subject: string | null;
  operatingProvince: string;
  departureDate: string | null;
  returnDate: string | null;
  travellerCount: number | null;
  createdAt: string;
  updatedAt: string;
  isConfirmedBooking: boolean;
  notice: string;
}

export default function TrackEnquiryPage() {
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enquiry, setEnquiry] = useState<TrackedEnquiry | null>(null);

  async function handleTrack(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setEnquiry(null);
    try {
      const res = await fetch("/api/enquiries/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceCode, email }),
      });
      const json = (await res.json()) as {
        enquiry?: TrackedEnquiry;
        error?: string;
      };
      if (!res.ok || !json.enquiry) {
        setError(json.error || "Unable to locate enquiry.");
        return;
      }
      setEnquiry(json.enquiry);
    } catch {
      setError("Network error while checking status.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Customer Portal</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Track Your Enquiry
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Enter the reference code issued when you submitted your enquiry along with your email address to view its current review status.
        </p>

        <form
          onSubmit={handleTrack}
          className="mt-8 space-y-4 rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-8"
        >
          <div>
            <label className="label-luxury" htmlFor="refCode">
              Reference Code *
            </label>
            <input
              id="refCode"
              required
              className="input-luxury font-mono uppercase"
              placeholder="ATT-2026-XXXXXX"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
            />
          </div>
          <div>
            <label className="label-luxury" htmlFor="trackEmail">
              Email Address *
            </label>
            <input
              id="trackEmail"
              type="email"
              required
              className="input-luxury"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-sm">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Check Enquiry Status
          </button>
        </form>

        {enquiry ? (
          <div className="mt-8 rounded-3xl border border-turquoise/40 bg-white p-7 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-lg font-bold text-navy">{enquiry.referenceCode}</p>
              <span className="rounded-full bg-gold-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-navy">
                {enquiry.status.replace("_", " ")}
              </span>
            </div>
            <p className="mt-3 font-serif text-xl font-semibold text-navy">
              {enquiry.subject || `${enquiry.enquiryType} enquiry`}
            </p>
            <dl className="mt-4 grid gap-3 border-t border-navy/10 pt-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Type</dt>
                <dd className="font-semibold capitalize text-navy">{enquiry.enquiryType.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Operating Jurisdiction</dt>
                <dd className="font-semibold text-navy">{enquiry.operatingProvince}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Submitted</dt>
                <dd className="font-semibold text-navy">{formatDateDisplay(enquiry.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-semibold text-navy">{formatDateDisplay(enquiry.updatedAt)}</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-ivory p-3.5 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
              <span>{enquiry.notice}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
