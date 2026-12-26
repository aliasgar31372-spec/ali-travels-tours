import { describe, expect, it } from "vitest";
import {
  anyEnquirySchema,
  containsForbiddenSensitiveField,
  newsletterSubscribeSchema,
} from "@/lib/validation/schemas";

const baseValidContact = {
  customerName: "Alex Rivera",
  customerEmail: "alex@example.com",
  customerPhone: "",
  customerProvince: "AB",
  operatingProvince: "AB",
  privacyConsent: true,
  marketingConsent: false,
};

describe("Enquiry & Newsletter Validation", () => {
  it("accepts a valid return flight enquiry", () => {
    const parsed = anyEnquirySchema.safeParse({
      ...baseValidContact,
      enquiryType: "flight",
      tripType: "return",
      departureAirport: "YYC",
      arrivalAirport: "LHR",
      departureDate: "2027-06-10",
      returnDate: "2027-06-24",
      adults: 2,
      children: 0,
      infants: 0,
      cabinClass: "economy",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects return flights with returnDate earlier than departureDate", () => {
    const parsed = anyEnquirySchema.safeParse({
      ...baseValidContact,
      enquiryType: "flight",
      tripType: "return",
      departureAirport: "YYC",
      arrivalAirport: "CDG",
      departureDate: "2027-06-24",
      returnDate: "2027-06-10",
      adults: 1,
      cabinClass: "business",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects multi-city flights with fewer than two legs", () => {
    const parsed = anyEnquirySchema.safeParse({
      ...baseValidContact,
      enquiryType: "flight",
      tripType: "multi_city",
      departureAirport: "YYC",
      arrivalAirport: "NRT",
      departureDate: "2027-09-01",
      multiCityLegs: [{ from: "YYC", to: "NRT", departureDate: "2027-09-01" }],
      adults: 1,
      cabinClass: "economy",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects hotel enquiries where check-out is before or equal to check-in", () => {
    const parsed = anyEnquirySchema.safeParse({
      ...baseValidContact,
      enquiryType: "hotel",
      destination: "Kyoto",
      checkInDate: "2027-10-12",
      checkOutDate: "2027-10-12",
      guests: 2,
      rooms: 1,
      accommodationStyle: "boutique_hotel",
      budgetRange: "CAD $250 - $450 / night",
    });
    expect(parsed.success).toBe(false);
  });

  it("requires privacyConsent = true on enquiries", () => {
    const parsed = anyEnquirySchema.safeParse({
      ...baseValidContact,
      privacyConsent: false,
      enquiryType: "contact",
      subject: "Hello",
      message: "Looking forward to travelling next year.",
    });
    expect(parsed.success).toBe(false);
  });

  it("detects and blocks forbidden sensitive identity or card fields", () => {
    expect(containsForbiddenSensitiveField({ passportNumber: "AB123456" })).toBe("passportNumber");
    expect(containsForbiddenSensitiveField({ cardNumber: "4242" })).toBe("cardNumber");
    expect(containsForbiddenSensitiveField({ cvv: "123" })).toBe("cvv");
    expect(containsForbiddenSensitiveField({ sin: "000" })).toBe("sin");
    expect(containsForbiddenSensitiveField({ customerName: "Safe" })).toBeNull();
  });

  it("enforces express CASL consent on newsletter subscriptions", () => {
    expect(
      newsletterSubscribeSchema.safeParse({
        email: "reader@example.com",
        consentGiven: false,
      }).success
    ).toBe(false);

    expect(
      newsletterSubscribeSchema.safeParse({
        email: "reader@example.com",
        consentGiven: true,
      }).success
    ).toBe(true);
  });
});
