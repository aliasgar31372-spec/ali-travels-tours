"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsletterFormProps {
  variant?: "light" | "dark";
}

export function NewsletterForm({ variant = "light" }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          consentGiven,
          website,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        unsubscribeToken?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setMessage(json.error || "Unable to complete subscription.");
        return;
      }
      setStatus("success");
      setMessage(json.message || "Subscribed.");
      setUnsubscribeToken(json.unsubscribeToken ?? null);
      setEmail("");
      setConsentGiven(false);
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div
        className={cn(
          "rounded-2xl border p-4 text-sm",
          variant === "dark"
            ? "border-turquoise/40 bg-navy-light text-ivory"
            : "border-turquoise/40 bg-turquoise-soft text-navy"
        )}
      >
        <p className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="h-4 w-4 text-turquoise" />
          <span>{message}</span>
        </p>
        {unsubscribeToken ? (
          <a
            href={`/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`}
            className="mt-2 inline-block text-xs underline opacity-80 hover:opacity-100"
          >
            Unsubscribe test link
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-email-${variant}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-email-${variant}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={cn(
            "flex-1 rounded-full px-4 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-gold/50",
            variant === "dark"
              ? "border border-white/20 bg-navy-light text-white placeholder:text-ivory/50"
              : "border border-navy/15 bg-white text-navy placeholder:text-slate-400"
          )}
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition disabled:opacity-60",
            variant === "dark"
              ? "bg-gold text-navy-deep hover:bg-gold-light"
              : "bg-navy text-white hover:bg-navy-light"
          )}
        >
          {status === "submitting" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : null}
          Subscribe
        </button>
      </div>

      <label
        className={cn(
          "flex items-start gap-2 text-[11px] leading-relaxed",
          variant === "dark" ? "text-ivory/70" : "text-slate-600"
        )}
      >
        <input
          type="checkbox"
          required
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 rounded border-gold accent-gold"
        />
        <span>
          I give express consent (CASL) to receive travel guides and updates from Ali Travels &amp; Tours. I can unsubscribe anytime.
        </span>
      </label>

      {status === "error" && message ? (
        <p role="alert" className="text-xs font-medium text-amber-300">
          <span className={variant === "light" ? "text-red-700" : "text-amber-300"}>
            {message}
          </span>
        </p>
      ) : null}
    </form>
  );
}
