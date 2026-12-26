import { NextResponse, type NextRequest } from "next/server";
import {
  PREVIEW_GATE_COOKIE,
  isPreviewGateEnabled,
  verifyPreviewCookie,
} from "@/lib/security/preview-gate";

const PUBLIC_GATE_PATHS = [
  "/preview-access",
  "/api/preview-access",
  "/api/health",
  "/_next",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_GATE_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Optional private preview gate for pre-approval development/staging deployments
  if (isPreviewGateEnabled()) {
    const cookie = request.cookies.get(PREVIEW_GATE_COOKIE)?.value;
    const valid = await verifyPreviewCookie(cookie);
    if (!valid) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Private preview access required." },
          { status: 401 }
        );
      }
      const loginUrl = new URL("/preview-access", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
