import { z } from "zod";

export const CUSTOMER_PROVINCE_CODES = [
  "AB",
  "ON",
  "BC",
  "SK",
  "MB",
  "QC",
  "NB",
  "NS",
  "PE",
  "NL",
  "YT",
  "NT",
  "NU",
  "INTL",
] as const;

export const OPERATING_PROVINCE_CODES = ["AB", "ON"] as const;

export const baseContactSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(120),
  customerEmail: z.string().trim().email("Please enter a valid email address.").max(180),
  customerPhone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal("")),
  customerProvince: z.enum(CUSTOMER_PROVINCE_CODES).default("AB"),
  operatingProvince: z.enum(OPERATING_PROVINCE_CODES).default("AB"),
  privacyConsent: z.literal(true, {
    errorMap: () => ({
      message: "You must acknowledge our Privacy Policy to submit an enquiry.",
    }),
  }),
  marketingConsent: z.boolean().default(false),
  website: z.string().optional(), // honeypot anti-spam field
});

const flightLegSchema = z.object({
  from: z.string().trim().min(2, "Enter departure airport or city.").max(80),
  to: z.string().trim().min(2, "Enter arrival airport or city.").max(80),
  departureDate: z.string().min(8, "Select a departure date."),
});

export const flightEnquiryObjectSchema = baseContactSchema.extend({
  enquiryType: z.literal("flight"),
  tripType: z.enum(["one_way", "return", "multi_city"]),
  departureAirport: z.string().trim().min(2, "Departure airport/city is required.").max(80),
  arrivalAirport: z.string().trim().min(2, "Arrival airport/city is required.").max(80),
  departureDate: z.string().min(8, "Departure date is required."),
  returnDate: z.string().optional().or(z.literal("")),
  multiCityLegs: z.array(flightLegSchema).max(6).optional(),
  adults: z.coerce.number().int().min(1).max(9),
  children: z.coerce.number().int().min(0).max(9).default(0),
  infants: z.coerce.number().int().min(0).max(4).default(0),
  cabinClass: z.enum(["economy", "premium_economy", "business", "first"]),
  flexibleDates: z.boolean().default(false),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

function refineFlight(
  data: z.infer<typeof flightEnquiryObjectSchema>,
  ctx: z.RefinementCtx
) {
  if (data.tripType === "return" && !data.returnDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["returnDate"],
      message: "Return date is required for return flights.",
    });
  }
  if (data.returnDate && data.departureDate && data.returnDate < data.departureDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["returnDate"],
      message: "Return date cannot be earlier than departure date.",
    });
  }
  if (data.infants > data.adults) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["infants"],
      message: "Number of infants cannot exceed number of adults.",
    });
  }
  if (data.tripType === "multi_city" && (!data.multiCityLegs || data.multiCityLegs.length < 2)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["multiCityLegs"],
      message: "Add at least two flight legs for a multi-city itinerary.",
    });
  }
}

export const flightEnquirySchema = flightEnquiryObjectSchema.superRefine(refineFlight);

export const hotelEnquiryObjectSchema = baseContactSchema.extend({
  enquiryType: z.literal("hotel"),
  destination: z.string().trim().min(2, "Destination is required.").max(120),
  checkInDate: z.string().min(8, "Check-in date is required."),
  checkOutDate: z.string().min(8, "Check-out date is required."),
  guests: z.coerce.number().int().min(1).max(30),
  rooms: z.coerce.number().int().min(1).max(15),
  accommodationStyle: z.enum([
    "luxury_resort",
    "boutique_hotel",
    "city_hotel",
    "family_suite",
    "villa",
    "budget_friendly",
  ]),
  budgetRange: z.string().trim().min(2).max(80),
  preferences: z.string().trim().max(2000).optional().or(z.literal("")),
});

function refineHotel(
  data: z.infer<typeof hotelEnquiryObjectSchema>,
  ctx: z.RefinementCtx
) {
  if (data.checkOutDate <= data.checkInDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["checkOutDate"],
      message: "Check-out date must be after check-in date.",
    });
  }
}

export const hotelEnquirySchema = hotelEnquiryObjectSchema.superRefine(refineHotel);

export const packageEnquirySchema = baseContactSchema.extend({
  enquiryType: z.literal("package"),
  packageId: z.string().trim().min(1).max(120).optional(),
  packageSlug: z.string().trim().min(1).max(120).optional(),
  packageTitle: z.string().trim().min(2).max(180),
  destinationSlug: z.string().trim().max(120).optional(),
  preferredStartDate: z.string().optional().or(z.literal("")),
  travellers: z.coerce.number().int().min(1).max(40),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const customHolidaySchema = baseContactSchema.extend({
  enquiryType: z.literal("custom_holiday"),
  destinationPreferences: z.string().trim().min(2, "Please share at least one destination.").max(300),
  departureCity: z.string().trim().min(2, "Departure city is required.").max(100),
  preferredDates: z.string().trim().min(3, "Please indicate approximate travel dates.").max(160),
  budgetRange: z.string().trim().min(2, "Please select an estimated budget range.").max(80),
  travellers: z.coerce.number().int().min(1).max(40),
  holidayType: z.enum([
    "family",
    "honeymoon",
    "luxury",
    "adventure",
    "group",
    "cultural",
    "customized",
  ]),
  specialRequests: z.string().trim().max(3000).optional().or(z.literal("")),
});

export const contactEnquirySchema = baseContactSchema.extend({
  enquiryType: z.literal("contact"),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(160),
  message: z.string().trim().min(10, "Please share at least a short message.").max(3000),
});

export const anyEnquirySchema = z
  .discriminatedUnion("enquiryType", [
    flightEnquiryObjectSchema,
    hotelEnquiryObjectSchema,
    packageEnquirySchema,
    customHolidaySchema,
    contactEnquirySchema,
  ])
  .superRefine((data, ctx) => {
    if (data.enquiryType === "flight") {
      refineFlight(data, ctx);
    } else if (data.enquiryType === "hotel") {
      refineHotel(data, ctx);
    }
  });

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  fullName: z.string().trim().max(120).optional().or(z.literal("")),
  province: z.enum(CUSTOMER_PROVINCE_CODES).optional(),
  consentGiven: z.literal(true, {
    errorMap: () => ({
      message: "Express consent is required under Canadian anti-spam rules.",
    }),
  }),
  website: z.string().optional(), // honeypot
});

export const enquiryTrackSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(6, "Enter your enquiry reference code.")
    .max(30)
    .toUpperCase(),
  email: z.string().trim().email("Enter the email used on the enquiry.").max(180),
});

export const complianceUpdateSchema = z.object({
  province: z.enum(OPERATING_PROVINCE_CODES),
  legal_name: z.string().trim().min(2).max(200).optional(),
  operating_trade_name: z.string().trim().min(2).max(200).optional(),
  legal_entity_identifier: z.string().trim().max(100).nullable().optional(),
  office_city: z.string().trim().min(2).max(100).optional(),
  office_address: z.string().trim().max(300).nullable().optional(),
  office_telephone: z.string().trim().max(40).nullable().optional(),
  registration_authority: z.string().trim().max(200).nullable().optional(),
  registration_number: z.string().trim().max(100).nullable().optional(),
  registration_status: z
    .enum([
      "not_started",
      "application_in_progress",
      "under_review",
      "approved",
      "suspended",
      "expired",
    ])
    .optional(),
  individual_certification_status: z
    .enum([
      "not_started",
      "application_in_progress",
      "under_review",
      "approved",
      "suspended",
      "expired",
    ])
    .optional(),
  approval_date: z.string().nullable().optional(),
  expiry_date: z.string().nullable().optional(),
  allow_enquiries: z.boolean().optional(),
  allow_promotional_site: z.boolean().optional(),
  allow_commercial_bookings: z.boolean().optional(),
  allow_live_payments: z.boolean().optional(),
  tico_registration_verified: z.boolean().optional(),
  tico_logo_authorized: z.boolean().optional(),
  kill_switch_active: z.boolean().optional(),
  compliance_notes: z.string().trim().max(2000).nullable().optional(),
});

/**
 * Guard against accidentally accepting sensitive identity / card fields in initial enquiries.
 */
const FORBIDDEN_ENQUIRY_KEYS = [
  "passport",
  "passportnumber",
  "sin",
  "ssn",
  "cardnumber",
  "cvv",
  "cvc",
  "creditcard",
];

export function containsForbiddenSensitiveField(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  for (const key of Object.keys(payload as Record<string, unknown>)) {
    const normalized = key.toLowerCase().replace(/[^a-z]/g, "");
    if (FORBIDDEN_ENQUIRY_KEYS.some((bad) => normalized.includes(bad))) {
      return key;
    }
  }
  return null;
}
