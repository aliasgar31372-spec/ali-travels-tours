export const PREVIEW_GATE_COOKIE = "att_preview_access";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isPreviewGateEnabled(): boolean {
  return Boolean(process.env.SITE_ACCESS_PASSWORD && process.env.SITE_ACCESS_PASSWORD.trim().length > 0);
}

export async function signPreviewToken(secret: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret || "ali-travels-dev-fallback-secret"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`att-preview:${password}`));
  return toHex(sig);
}

export async function verifyPreviewCookie(cookieValue: string | undefined): Promise<boolean> {
  const password = process.env.SITE_ACCESS_PASSWORD?.trim();
  if (!password) return true;
  if (!cookieValue) return false;
  const secret = process.env.SITE_ACCESS_COOKIE_SECRET || password;
  const expected = await signPreviewToken(secret, password);
  return timingSafeEqual(cookieValue, expected);
}
