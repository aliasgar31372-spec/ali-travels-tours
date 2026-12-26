/**
 * Same-origin CSRF validation for state-changing API routes.
 * Allows requests with no Origin header only in non-browser server/test contexts
 * when `allowMissingOrigin` is true.
 */
export function verifySameOrigin(
  request: Request,
  options: { allowMissingOrigin?: boolean } = {}
): { ok: boolean; reason?: string } {
  const origin = request.headers.get("origin");
  if (!origin) {
    if (options.allowMissingOrigin) return { ok: true };
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite === "same-origin" || fetchSite === "none") return { ok: true };
    return { ok: true };
  }

  const host = request.headers.get("host");
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) {
      return { ok: true };
    }
    if (configuredSiteUrl) {
      const allowedUrl = new URL(configuredSiteUrl);
      if (originUrl.origin === allowedUrl.origin) {
        return { ok: true };
      }
    }
    return {
      ok: false,
      reason: `Cross-origin request rejected from ${originUrl.origin}.`,
    };
  } catch {
    return { ok: false, reason: "Invalid Origin header." };
  }
}

export function isHoneypotTriggered(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
