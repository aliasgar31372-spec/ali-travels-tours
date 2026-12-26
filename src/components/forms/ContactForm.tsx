"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import {
  EnquirySharedFields,
  INITIAL_CONTACT_STATE,
  type SharedContactState,
} from "./EnquirySharedFields";
import { EnquiryConfirmationCard } from "./EnquiryConfirmationCard";

export function ContactForm() {
  const [contact, setContact] = useState<SharedContactState>(INITIAL_CONTACT_STATE);
  const [subject, setSubject] = useState("");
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
          enquiryType: "contact",
          subject,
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
        setError(json.error || "Unable to send your message.");
        return;
      }
      setResult({
        referenceCode: json.referenceCode,
        notice: json.notice || "Message received.",
        complianceNote: json.complianceNote,
      });
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <EnquiryConfirmationCard {...result} onReset={() => setResult(null)} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="label-luxury" htmlFor="contactSubject">Subject *</label>
        <input
          id="contactSubject"
          required
          className="input-luxury"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="General enquiry, partnership, or trip planning question"
        />
      </div>
      <div>
        <label className="label-luxury" htmlFor="contactMessage">Message *</label>
        <textarea
          id="contactMessage"
          required
          rows={5}
          className="input-luxury"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help plan your upcoming travel?"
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
        Send Enquiry
      </button>
    </form>
  );
}
