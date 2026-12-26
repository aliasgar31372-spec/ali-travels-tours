"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  EnquirySharedFields,
  INITIAL_CONTACT_STATE,
  type SharedContactState,
} from "./EnquirySharedFields";
import { EnquiryConfirmationCard } from "./EnquiryConfirmationCard";

interface MultiLeg {
  from: string;
  to: string;
  departureDate: string;
}

export function FlightEnquiryForm({ defaultTo = "" }: { defaultTo?: string }) {
  const [contact, setContact] = useState<SharedContactState>(INITIAL_CONTACT_STATE);
  const [tripType, setTripType] = useState<"one_way" | "return" | "multi_city">("return");
  const [departureAirport, setDepartureAirport] = useState("Calgary (YYC)");
  const [arrivalAirport, setArrivalAirport] = useState(defaultTo);
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [multiCityLegs, setMultiCityLegs] = useState<MultiLeg[]>([
    { from: "YYC", to: "", departureDate: "" },
    { from: "", to: "YYC", departureDate: "" },
  ]);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState<"economy" | "premium_economy" | "business" | "first">("economy");
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    referenceCode: string;
    notice: string;
    complianceNote?: string;
  } | null>(null);

  function updateLeg(index: number, patch: Partial<MultiLeg>) {
    setMultiCityLegs((prev) =>
      prev.map((leg, i) => (i === index ? { ...leg, ...patch } : leg))
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...contact,
        enquiryType: "flight",
        tripType,
        departureAirport:
          tripType === "multi_city"
            ? multiCityLegs[0]?.from || departureAirport
            : departureAirport,
        arrivalAirport:
          tripType === "multi_city"
            ? multiCityLegs[multiCityLegs.length - 1]?.to || arrivalAirport
            : arrivalAirport,
        departureDate:
          tripType === "multi_city"
            ? multiCityLegs[0]?.departureDate || departureDate
            : departureDate,
        returnDate: tripType === "return" ? returnDate : "",
        multiCityLegs: tripType === "multi_city" ? multiCityLegs : undefined,
        adults,
        children,
        infants,
        cabinClass,
        flexibleDates,
        notes,
      };
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        referenceCode?: string;
        notice?: string;
        complianceNote?: string;
        error?: string;
      };
      if (!res.ok || !json.referenceCode) {
        setError(json.error || "Unable to submit flight enquiry.");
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
    return (
      <EnquiryConfirmationCard
        {...result}
        onReset={() => setResult(null)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Trip Type Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { value: "return", label: "Return" },
            { value: "one_way", label: "One-Way" },
            { value: "multi_city", label: "Multi-City" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setTripType(tab.value)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tripType === tab.value
                ? "bg-navy text-white"
                : "border border-navy/15 bg-ivory text-navy hover:border-gold"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tripType !== "multi_city" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-luxury" htmlFor="depAirport">
              Departure Airport / City *
            </label>
            <input
              id="depAirport"
              required
              className="input-luxury"
              value={departureAirport}
              onChange={(e) => setDepartureAirport(e.target.value)}
              placeholder="e.g. Calgary (YYC)"
            />
          </div>
          <div>
            <label className="label-luxury" htmlFor="arrAirport">
              Arrival Airport / City *
            </label>
            <input
              id="arrAirport"
              required
              className="input-luxury"
              value={arrivalAirport}
              onChange={(e) => setArrivalAirport(e.target.value)}
              placeholder="e.g. London (LHR)"
            />
          </div>
          <div>
            <label className="label-luxury" htmlFor="depDate">
              Departure Date *
            </label>
            <input
              id="depDate"
              type="date"
              required
              className="input-luxury"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
            />
          </div>
          {tripType === "return" ? (
            <div>
              <label className="label-luxury" htmlFor="retDate">
                Return Date *
              </label>
              <input
                id="retDate"
                type="date"
                required
                className="input-luxury"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {multiCityLegs.map((leg, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-2xl border border-navy/10 bg-ivory/70 p-4 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-4">
                <label className="label-luxury">Leg {idx + 1} From *</label>
                <input
                  required
                  className="input-luxury"
                  value={leg.from}
                  onChange={(e) => updateLeg(idx, { from: e.target.value })}
                  placeholder="YYC"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="label-luxury">To *</label>
                <input
                  required
                  className="input-luxury"
                  value={leg.to}
                  onChange={(e) => updateLeg(idx, { to: e.target.value })}
                  placeholder="CDG"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="label-luxury">Date *</label>
                <input
                  required
                  type="date"
                  className="input-luxury"
                  value={leg.departureDate}
                  onChange={(e) =>
                    updateLeg(idx, { departureDate: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-1">
                {multiCityLegs.length > 2 ? (
                  <button
                    type="button"
                    aria-label={`Remove leg ${idx + 1}`}
                    onClick={() =>
                      setMultiCityLegs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          ))}
          {multiCityLegs.length < 6 ? (
            <button
              type="button"
              onClick={() =>
                setMultiCityLegs((prev) => [
                  ...prev,
                  { from: "", to: "", departureDate: "" },
                ])
              }
              className="btn-outline px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Another Flight Leg
            </button>
          ) : null}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="label-luxury" htmlFor="adults">Adults (12+)</label>
          <input
            id="adults"
            type="number"
            min={1}
            max={9}
            className="input-luxury"
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="children">Children (2–11)</label>
          <input
            id="children"
            type="number"
            min={0}
            max={9}
            className="input-luxury"
            value={children}
            onChange={(e) => setChildren(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="infants">Infants (&lt;2)</label>
          <input
            id="infants"
            type="number"
            min={0}
            max={4}
            className="input-luxury"
            value={infants}
            onChange={(e) => setInfants(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="cabinClass">Cabin Class</label>
          <select
            id="cabinClass"
            className="input-luxury"
            value={cabinClass}
            onChange={(e) =>
              setCabinClass(e.target.value as typeof cabinClass)
            }
          >
            <option value="economy">Economy</option>
            <option value="premium_economy">Premium Economy</option>
            <option value="business">Business Class</option>
            <option value="first">First Class</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-navy/80">
        <input
          type="checkbox"
          checked={flexibleDates}
          onChange={(e) => setFlexibleDates(e.target.checked)}
          className="h-4 w-4 rounded accent-gold"
        />
        My travel dates are flexible (±3 days)
      </label>

      <div>
        <label className="label-luxury" htmlFor="flightNotes">
          Preferred Airlines or Routing Notes
        </label>
        <textarea
          id="flightNotes"
          rows={3}
          className="input-luxury"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Direct flights preferred, stopover preferences, baggage considerations..."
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

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full py-3.5 text-sm sm:w-auto sm:px-10"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Submit Flight Enquiry
      </button>
    </form>
  );
}
