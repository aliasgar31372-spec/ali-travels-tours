"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import {
  EnquirySharedFields,
  INITIAL_CONTACT_STATE,
  type SharedContactState,
} from "./EnquirySharedFields";
import { EnquiryConfirmationCard } from "./EnquiryConfirmationCard";

export function HotelEnquiryForm({
  defaultDestination = "",
}: {
  defaultDestination?: string;
}) {
  const [contact, setContact] = useState<SharedContactState>(INITIAL_CONTACT_STATE);
  const [destination, setDestination] = useState(defaultDestination);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [accommodationStyle, setAccommodationStyle] = useState<
    "luxury_resort" | "boutique_hotel" | "city_hotel" | "family_suite" | "villa" | "budget_friendly"
  >("boutique_hotel");
  const [budgetRange, setBudgetRange] = useState("CAD $250 – $450 / night");
  const [preferences, setPreferences] = useState("");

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
          enquiryType: "hotel",
          destination,
          checkInDate,
          checkOutDate,
          guests,
          rooms,
          accommodationStyle,
          budgetRange,
          preferences,
        }),
      });
      const json = (await res.json()) as {
        referenceCode?: string;
        notice?: string;
        complianceNote?: string;
        error?: string;
      };
      if (!res.ok || !json.referenceCode) {
        setError(json.error || "Unable to submit hotel enquiry.");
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label-luxury" htmlFor="hotelDest">
            Destination / City *
          </label>
          <input
            id="hotelDest"
            required
            className="input-luxury"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Kyoto, Dubai, Banff, Maldives"
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="checkIn">Check-In Date *</label>
          <input
            id="checkIn"
            type="date"
            required
            className="input-luxury"
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="checkOut">Check-Out Date *</label>
          <input
            id="checkOut"
            type="date"
            required
            className="input-luxury"
            value={checkOutDate}
            onChange={(e) => setCheckOutDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="guests">Guests</label>
          <input
            id="guests"
            type="number"
            min={1}
            max={30}
            className="input-luxury"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="rooms">Rooms</label>
          <input
            id="rooms"
            type="number"
            min={1}
            max={15}
            className="input-luxury"
            value={rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label-luxury" htmlFor="style">Accommodation Preference</label>
          <select
            id="style"
            className="input-luxury"
            value={accommodationStyle}
            onChange={(e) =>
              setAccommodationStyle(e.target.value as typeof accommodationStyle)
            }
          >
            <option value="luxury_resort">Luxury Resort</option>
            <option value="boutique_hotel">Boutique Hotel</option>
            <option value="city_hotel">City Centre Hotel</option>
            <option value="family_suite">Family Suite / Connecting Rooms</option>
            <option value="villa">Private Villa / Overwater</option>
            <option value="budget_friendly">Value &amp; Comfort</option>
          </select>
        </div>
        <div>
          <label className="label-luxury" htmlFor="hotelBudget">Estimated Budget *</label>
          <select
            id="hotelBudget"
            className="input-luxury"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
          >
            <option>Under CAD $250 / night</option>
            <option>CAD $250 – $450 / night</option>
            <option>CAD $450 – $850 / night</option>
            <option>CAD $850+ / night (Ultra-Luxury)</option>
            <option>Flexible — Recommend options</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label-luxury" htmlFor="hotelPrefs">
          Room Preferences &amp; Special Notes
        </label>
        <textarea
          id="hotelPrefs"
          rows={3}
          className="input-luxury"
          value={preferences}
          onChange={(e) => setPreferences(e.target.value)}
          placeholder="Breakfast included, accessible rooms, ocean view, airport shuttle, proximity to transit..."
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
        Submit Hotel Enquiry
      </button>
    </form>
  );
}
