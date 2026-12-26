"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import {
  EnquirySharedFields,
  INITIAL_CONTACT_STATE,
  type SharedContactState,
} from "./EnquirySharedFields";
import { EnquiryConfirmationCard } from "./EnquiryConfirmationCard";

export function CustomPlannerForm({
  defaultDestination = "",
}: {
  defaultDestination?: string;
}) {
  const [contact, setContact] = useState<SharedContactState>(INITIAL_CONTACT_STATE);
  const [destinationPreferences, setDestinationPreferences] = useState(defaultDestination);
  const [departureCity, setDepartureCity] = useState("Calgary (YYC)");
  const [preferredDates, setPreferredDates] = useState("");
  const [budgetRange, setBudgetRange] = useState("CAD $6,000 – $12,000");
  const [travellers, setTravellers] = useState(2);
  const [holidayType, setHolidayType] = useState<
    "family" | "honeymoon" | "luxury" | "adventure" | "group" | "cultural" | "customized"
  >("customized");
  const [specialRequests, setSpecialRequests] = useState("");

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
          enquiryType: "custom_holiday",
          destinationPreferences,
          departureCity,
          preferredDates,
          budgetRange,
          travellers,
          holidayType,
          specialRequests,
        }),
      });
      const json = (await res.json()) as {
        referenceCode?: string;
        notice?: string;
        complianceNote?: string;
        error?: string;
      };
      if (!res.ok || !json.referenceCode) {
        setError(json.error || "Unable to submit custom holiday request.");
        return;
      }
      setResult({
        referenceCode: json.referenceCode,
        notice: json.notice || "Enquiry received.",
        complianceNote: json.complianceNote,
      });
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <EnquiryConfirmationCard {...result} onReset={() => setResult(null)} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label-luxury" htmlFor="destPrefs">
            Destination Preferences *
          </label>
          <input
            id="destPrefs"
            required
            className="input-luxury"
            value={destinationPreferences}
            onChange={(e) => setDestinationPreferences(e.target.value)}
            placeholder="e.g. Switzerland + Italy, or Japan in autumn"
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="depCity">Departure City *</label>
          <input
            id="depCity"
            required
            className="input-luxury"
            value={departureCity}
            onChange={(e) => setDepartureCity(e.target.value)}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="prefDates">Approximate Travel Dates *</label>
          <input
            id="prefDates"
            required
            className="input-luxury"
            value={preferredDates}
            onChange={(e) => setPreferredDates(e.target.value)}
            placeholder="e.g. October 2027 (10–12 days)"
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="holidayType">Holiday Style</label>
          <select
            id="holidayType"
            className="input-luxury"
            value={holidayType}
            onChange={(e) =>
              setHolidayType(e.target.value as typeof holidayType)
            }
          >
            <option value="customized">Customized Vacation</option>
            <option value="family">Family Holiday</option>
            <option value="honeymoon">Honeymoon Holiday</option>
            <option value="luxury">Luxury Escape</option>
            <option value="adventure">Adventure Travel</option>
            <option value="group">Group Tour</option>
            <option value="cultural">Cultural Tour</option>
          </select>
        </div>
        <div>
          <label className="label-luxury" htmlFor="budgetRange">Budget Range (Total CAD) *</label>
          <select
            id="budgetRange"
            className="input-luxury"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
          >
            <option>Under CAD $3,500</option>
            <option>CAD $3,500 – $6,000</option>
            <option>CAD $6,000 – $12,000</option>
            <option>CAD $12,000 – $25,000</option>
            <option>CAD $25,000+</option>
          </select>
        </div>
        <div>
          <label className="label-luxury" htmlFor="customTravellers">Number of Travellers</label>
          <input
            id="customTravellers"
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
        <label className="label-luxury" htmlFor="specialRequests">
          Special Requests &amp; Travel Rhythm
        </label>
        <textarea
          id="specialRequests"
          rows={4}
          className="input-luxury"
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Tell us about milestone celebrations, dietary needs, accessibility, pacing, or must-see experiences..."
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

      <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-sm sm:w-auto sm:px-10">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Submit Custom Holiday Request
      </button>
    </form>
  );
}
