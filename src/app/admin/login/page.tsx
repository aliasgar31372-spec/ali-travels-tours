"use client";

import { useState, type FormEvent } from "react";
import { Lock, Loader2, ShieldCheck } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const supabaseReady = isSupabaseConfigured();

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    if (!supabaseReady) {
      setError(
        "Supabase Auth is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }

      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.find((f) => f.status === "verified");
      if (totpFactor) {
        setMfaFactorId(totpFactor.id);
        return;
      }

      window.location.href = "/admin";
    } catch {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaVerify(e: FormEvent) {
    e.preventDefault();
    if (!mfaFactorId) return;
    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: challenge, error: challengeErr } =
        await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challengeErr || !challenge) {
        setError(challengeErr?.message || "Unable to create MFA challenge.");
        return;
      }
      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });
      if (verifyErr) {
        setError(verifyErr.message);
        return;
      }
      window.location.href = "/admin";
    } catch {
      setError("MFA verification failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-editorial flex min-h-[75vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-navy/10 bg-white p-8 shadow-editorial">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-gold-light">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-navy">
          Administration Sign In
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Private management portal for Ali Travels &amp; Tours. Role-based authorization and TOTP MFA (AAL2) are enforced when Supabase Auth is configured.
        </p>

        {!supabaseReady ? (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Configuration Needed:</strong> Supabase environment variables are not set yet. Mutations remain locked fail-closed.
          </div>
        ) : null}

        {!mfaFactorId ? (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label className="label-luxury" htmlFor="adminEmail">Email</label>
              <input
                id="adminEmail"
                type="email"
                required
                className="input-luxury"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.ca"
              />
            </div>
            <div>
              <label className="label-luxury" htmlFor="adminPassword">Password</label>
              <input
                id="adminPassword"
                type="password"
                required
                className="input-luxury"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <p role="alert" className="text-xs font-medium text-red-700">{error}</p>
            ) : null}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="mt-6 space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-turquoise-soft p-3 text-xs text-turquoise-dark">
              <ShieldCheck className="h-4 w-4" />
              <span>Enter the 6-digit code from your authenticator app (AAL2).</span>
            </div>
            <div>
              <label className="label-luxury" htmlFor="mfaCode">Authenticator Code</label>
              <input
                id="mfaCode"
                inputMode="numeric"
                pattern="[0-9]{6}"
                required
                className="input-luxury font-mono text-center text-lg tracking-[0.3em]"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="000000"
              />
            </div>
            {error ? (
              <p role="alert" className="text-xs font-medium text-red-700">{error}</p>
            ) : null}
            <button type="submit" disabled={loading} className="btn-gold w-full py-3">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Verify MFA &amp; Enter Portal
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
