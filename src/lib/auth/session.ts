import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { UserRole } from "@/types/database";

export interface AuthenticatedSession {
  userId: string;
  email: string;
  role: UserRole;
  aal: "aal1" | "aal2";
  mfaSatisfied: boolean;
}

export async function getAuthenticatedSession(): Promise<AuthenticatedSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.is_active === false) return null;

  const role = (profile.role as UserRole) || "customer";

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const currentAal = aalData?.currentLevel === "aal2" ? "aal2" : "aal1";
  const requireMfa = process.env.REQUIRE_ADMIN_MFA !== "false";

  const mfaSatisfied =
    role === "customer" || !requireMfa || currentAal === "aal2";

  return {
    userId: user.id,
    email: user.email ?? "",
    role,
    aal: currentAal,
    mfaSatisfied,
  };
}

export async function requireAdminApiAccess(): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; status: 401 | 403 | 503; error: string }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase authentication is not configured. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to unlock admin mutations.",
    };
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (session.role !== "admin" && session.role !== "staff") {
    return { ok: false, status: 403, error: "Administrator or staff role required." };
  }
  if (!session.mfaSatisfied) {
    return {
      ok: false,
      status: 403,
      error: "Multi-factor authentication (AAL2) is required for administrator access.",
    };
  }

  return { ok: true, session };
}
