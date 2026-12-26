import type { Metadata } from "next";
import { Plane, ShieldCheck } from "lucide-react";
import { FlightEnquiryForm } from "@/components/forms/FlightEnquiryForm";

export const metadata: Metadata = {
  title: "Flight Enquiries",
  description:
    "Submit one-way, return, or multi-city flight enquiries. Phase 1 enquiry service — live airline reservations will be enabled once authorized.",
};

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  const { to = "" } = await searchParams;

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Air Travel</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Flight Enquiries
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Request one-way, return, or multi-city itineraries across economy, premium economy, business, or first class cabins.
        </p>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-navy/10 bg-white p-4 text-xs text-slate-600 shadow-card">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
        <p>
          <strong>Phase 1 — Enquiry Service Only:</strong> Live airline pricing and instant ticketing (Amadeus / Travelport+ adapters) remain disabled until supplier agreements, testing, and regulatory approvals are completed. Submitting this form does not issue a ticket or reserve seats.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold-light">
            <Plane className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Flight Search &amp; Enquiry Request
          </h2>
        </div>
        <FlightEnquiryForm defaultTo={to} />
      </div>
    </div>
  );
}
