import { describe, expect, it } from "vitest";
import { AmadeusAdapter } from "@/lib/booking/adapters/amadeus";
import { TravelportAdapter } from "@/lib/booking/adapters/travelport";
import { sendVerifiedBookingConfirmation } from "@/lib/email/service";
import {
  escapeHtml,
  renderEnquiryReceivedEmail,
} from "@/lib/email/templates";
import {
  checkRateLimit,
  resetRateLimitsForTest,
} from "@/lib/security/rate-limit";
import { signPreviewToken, verifyPreviewCookie } from "@/lib/security/preview-gate";

describe("Live Booking Adapters, Emails & Security Utilities", () => {
  it("never fabricates flight or hotel availability in Amadeus or Travelport adapters", async () => {
    const amadeus = new AmadeusAdapter("sandbox");
    const travelport = new TravelportAdapter("sandbox");

    const f1 = await amadeus.searchFlights({
      origin: "YYC",
      destination: "LHR",
      departureDate: "2027-07-01",
      adults: 2,
      cabinClass: "economy",
      operatingProvince: "AB",
    });
    const h1 = await travelport.searchHotels({
      destinationCode: "TYO",
      checkInDate: "2027-07-01",
      checkOutDate: "2027-07-05",
      guests: 2,
      rooms: 1,
      operatingProvince: "AB",
    });

    expect(f1.ok).toBe(false);
    expect(f1.data).toBeUndefined();
    expect(h1.ok).toBe(false);
    expect(h1.data).toBeUndefined();
  });

  it("refuses to send booking confirmation email without verified supplier reference", async () => {
    await expect(
      sendVerifiedBookingConfirmation({
        to: "guest@example.com",
        customerName: "Alex",
        bookingReference: "BK-123",
        supplierConfirmationRef: "",
        isSupplierVerified: false,
      })
    ).rejects.toThrow(/verified supplier confirmation/i);
  });

  it("escapes HTML and clarifies enquiry emails are NOT confirmed bookings", () => {
    expect(escapeHtml("<script>alert(1)</script>")).toBe(
      "&lt;script&gt;alert(1)&lt;/script&gt;"
    );
    const mail = renderEnquiryReceivedEmail({
      customerName: "<b>Alex</b>",
      referenceCode: "ATT-2026-ABC123",
      enquiryType: "flight",
      operatingProvince: "AB",
    });
    expect(mail.html).toContain("&lt;b&gt;Alex&lt;/b&gt;");
    expect(mail.html).toContain("NOT");
    expect(mail.html).toContain("confirmed booking");
  });

  it("rate limits excessive requests within a sliding window", () => {
    resetRateLimitsForTest();
    expect(checkRateLimit("client-1", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("client-1", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("client-1", 2, 60_000).allowed).toBe(false);
  });

  it("signs and verifies private preview cookies using HMAC-SHA256", async () => {
    process.env.SITE_ACCESS_PASSWORD = "secret-password-test";
    process.env.SITE_ACCESS_COOKIE_SECRET = "signing-key-test-123456";
    const token = await signPreviewToken(
      process.env.SITE_ACCESS_COOKIE_SECRET,
      process.env.SITE_ACCESS_PASSWORD
    );
    expect(await verifyPreviewCookie(token)).toBe(true);
    expect(await verifyPreviewCookie("tampered-token")).toBe(false);
    delete process.env.SITE_ACCESS_PASSWORD;
    delete process.env.SITE_ACCESS_COOKIE_SECRET;
  });
});
