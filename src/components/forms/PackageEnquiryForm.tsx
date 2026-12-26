"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import {
  EnquirySharedFields,
  INITIAL_CONTACT_STATE,
  type SharedContactState,
} from "./EnquirySharedFields";
import { EnquiryConfirmationCard } from "./EnquiryConfirmationCard";

export function PackageEnquiryForm({
  packageId,
  packageSlug,
  packageTitle,
  destinationSlug,
}: {
  packageId: string;
  packageSlug: string;
  packageTitle: string;
  destinationSlug: string;
}) {
  const [contact, setContact] = useState<SharedContactState>(INITIAL_CONTACT_STATE);
  const [preferredStartDate, setPreferredStartDate] = useState("");
  const [travellers, setTravellers] = useState(2);
  const [budgetRange, setBudgetRange] = useState("CAD $5,000 – $10,000 total");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    referenceCode: string;
    notice: string;
    complianceNote?: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          enquiryType: "package",
          packageId,
          packageSlug,
          packageTitle,
          destinationSlug,
          preferredStartDate,
          travellers,
          budgetRange,
          message,
        }),
      });
      const json = (await res.json()) as {
        referenceCode?: string;
        notice?: string;
        complianceNote?: string;
        error?: string;
      };
      if (!res.ok || !json.referenceCode) {
        setError(json.error || "Unable to submit package enquiry.");
        return;
      }
      setResult({
        referenceCode: json.referenceCode,
        notice: json.notice || "Enquiry received.",
        complianceNote: json.complianceNote,
      });
    } catch {
      setError("Network error while submitting enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <EnquiryConfirmationCard {...result} onReset={() => setResult(null)} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-luxury" htmlFor="pkgDate">Preferred Start Date</label>
          <input
            id="pkgDate"
            type="date"
            className="input-luxury"
            value={preferredStartDate}
            onChange={(e) => setPreferredStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="pkgTravellers">Travellers</label>
          <input
            id="pkgTravellers"
            type="number"
            min={1}
            max={40}
            className="input-luxury"
            value={travellers}
            onChange={(e) => setTravellers(Number(e.target.value))}
          />
        </div>
      </div>

      <div>
        <label className="label-luxury" htmlFor="pkgBudget">Estimated Total Budget</label>
        <select
          id="pkgBudget"
          className="input-luxury"
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
        >
          <option>Under CAD $5,000 total</option>
          <option>CAD $5,000 – $10,000 total</option>
          <option>CAD $10,000 – $20,000 total</option>
          <option>CAD $20,000+ total</option>
          <option>Flexible — Please advise</option>
        </select>
      </div>

      <div>
        <label className="label-luxury" htmlFor="pkgMessage">Customization Notes</label>
        <textarea
          id="pkgMessage"
          rows={3}
          className="input-luxury"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us if you'd like to extend nights, upgrade hotels, or combine cities."
        />
      </div>

      <EnquirySharedFields
        state={contact}
        onChange={(patch) => setContact((prev) => ({ ...prev, ...patch }))}
      />

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5 text-sm">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Request Package Enquiry
      </button>
    </form>
  );
}
