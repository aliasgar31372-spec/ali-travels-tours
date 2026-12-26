"use client";

import { useState, type FormEvent } from "react";
import { Lock, Loader2 } from "lucide-react";

export default function PreviewAccessPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/preview-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        setError(json.error || "Incorrect password.");
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next") || "/";
      window.location.href = next.startsWith("/") ? next : "/";
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-editorial flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-navy/10 bg-white p-8 shadow-editorial">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-gold-light">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-navy">
          Private Preview Environment
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          This pre-approval development environment for Ali Travels &amp; Tours is password protected to satisfy Ontario/TICO and pre-registration compliance controls.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label-luxury" htmlFor="previewPass">
              Access Password
            </label>
            <input
              id="previewPass"
              type="password"
              required
              className="input-luxury"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter preview password"
            />
          </div>
          {error ? (
            <p role="alert" className="text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Unlock Preview
          </button>
        </form>
      </div>
    </div>
  );
}
