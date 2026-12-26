import type { Metadata } from "next";
import { Hotel, ShieldCheck } from "lucide-react";
import { HotelEnquiryForm } from "@/components/forms/HotelEnquiryForm";

export const metadata: Metadata = {
  title: "Hotel Enquiries",
  description:
    "Submit tailored hotel and resort accommodation enquiries with dates, guest counts, room preferences, and budget range.",
};

export default async function HotelsPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const { destination = "" } = await searchParams;

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Stays &amp; Sanctuaries</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Hotel Enquiries
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          From alpine lodges and urban boutique hotels to private overwater villas, share your preferred destination, dates, and style.
        </p>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-navy/10 bg-white p-4 text-xs text-slate-600 shadow-card">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
        <p>
          <strong>Phase 1 — Enquiry Service Only:</strong> Live hotel inventory availability is not connected yet. Quotations reflect verified supplier pricing only after review.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold-light">
            <Hotel className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Accommodation Request
          </h2>
        </div>
        <HotelEnquiryForm defaultDestination={destination} />
      </div>
    </div>
  );
}
