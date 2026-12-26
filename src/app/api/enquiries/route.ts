import { NextResponse } from "next/server";
import { evaluateCompliance } from "@/lib/compliance/engine";
import {
  getGlobalComplianceState,
  getJurisdictionProfile,
  listEnquiries,
  saveEnquiry,
} from "@/lib/data/store";
import { requireAdminApiAccess } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/service";
import {
  renderAdminEnquiryAlertEmail,
  renderEnquiryReceivedEmail,
} from "@/lib/email/templates";
import { isHoneypotTriggered, verifySameOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { generateReferenceCode } from "@/lib/utils";
import {
  anyEnquirySchema,
  containsForbiddenSensitiveField,
} from "@/lib/validation/schemas";
import type { EnquiryRecord } from "@/types/database";

export async function GET(request: Request) {
  const auth = await requireAdminApiAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const enquiries = await listEnquiries({
    province: searchParams.get("province") ?? undefined,
    enquiryType: searchParams.get("type") ?? undefined,
    status: searchParams.get("status") ?? undefined,
  });

  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  const csrf = verifySameOrigin(request, { allowMissingOrigin: true });
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const ip = getClientIdentifier(request.headers);
  const rate = checkRateLimit(`enquiry:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Reject any accidental passport, SIN, or payment card fields
  const forbiddenField = containsForbiddenSensitiveField(body);
  if (forbiddenField) {
    return NextResponse.json(
      {
        error: `Do not submit sensitive identity or payment field '${forbiddenField}' on an initial enquiry.`,
      },
      { status: 400 }
    );
  }

  // Silent discard for bots filling the honeypot field
  if (
    body &&
    typeof body === "object" &&
    isHoneypotTriggered((body as Record<string, unknown>).website)
  ) {
    return NextResponse.json({
      ok: true,
      referenceCode: "ATT-RECEIVED",
      notice: "Enquiry acknowledged.",
    });
  }

  const parsed = anyEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const [profile, globalState] = await Promise.all([
    getJurisdictionProfile(data.operatingProvince),
    getGlobalComplianceState(),
  ]);

  const compliance = evaluateCompliance({
    operatingProvince: data.operatingProvince,
    customerProvince: data.customerProvince,
    requestedAction: "submit_enquiry",
    profile,
    globalState,
  });

  if (!compliance.allowed) {
    return NextResponse.json(
      {
        error: compliance.message,
        reasonCode: compliance.reasonCode,
        requiresTicoReview: compliance.requiresTicoReview,
      },
      { status: 403 }
    );
  }

  const now = new Date().toISOString();
  const referenceCode = generateReferenceCode("ATT");

  let travelDetails: Record<string, unknown> = {};
  let subject: string | null = null;
  let message: string | null = null;
  let budgetRange: string | null = null;
  let travellerCount: number | null = null;
  let departureDate: string | null = null;
  let returnDate: string | null = null;

  if (data.enquiryType === "flight") {
    subject = `Flight Enquiry: ${data.departureAirport} to ${data.arrivalAirport}`;
    travelDetails = {
      tripType: data.tripType,
      departureAirport: data.departureAirport,
      arrivalAirport: data.arrivalAirport,
      departureDate: data.departureDate,
      returnDate: data.returnDate || null,
      multiCityLegs: data.multiCityLegs || [],
      adults: data.adults,
      children: data.children,
      infants: data.infants,
      cabinClass: data.cabinClass,
      flexibleDates: data.flexibleDates,
    };
    message = data.notes || null;
    travellerCount = data.adults + data.children + data.infants;
    departureDate = data.departureDate;
    returnDate = data.returnDate || null;
  } else if (data.enquiryType === "hotel") {
    subject = `Hotel Enquiry: ${data.destination}`;
    travelDetails = {
      destination: data.destination,
      checkInDate: data.checkInDate,
      checkOutDate: data.checkOutDate,
      guests: data.guests,
      rooms: data.rooms,
      accommodationStyle: data.accommodationStyle,
    };
    budgetRange = data.budgetRange;
    travellerCount = data.guests;
    departureDate = data.checkInDate;
    returnDate = data.checkOutDate;
    message = data.preferences || null;
  } else if (data.enquiryType === "package") {
    subject = `Package Enquiry: ${data.packageTitle}`;
    travelDetails = {
      packageId: data.packageId || null,
      packageSlug: data.packageSlug || null,
      packageTitle: data.packageTitle,
      destinationSlug: data.destinationSlug || null,
      preferredStartDate: data.preferredStartDate || null,
      isSamplePackage: true,
    };
    budgetRange = data.budgetRange || null;
    travellerCount = data.travellers;
    departureDate = data.preferredStartDate || null;
    message = data.message || null;
  } else if (data.enquiryType === "custom_holiday") {
    subject = `Custom Holiday: ${data.destinationPreferences}`;
    travelDetails = {
      destinationPreferences: data.destinationPreferences,
      departureCity: data.departureCity,
      preferredDates: data.preferredDates,
      holidayType: data.holidayType,
    };
    budgetRange = data.budgetRange;
    travellerCount = data.travellers;
    message = data.specialRequests || null;
  } else {
    subject = data.subject;
    message = data.message;
  }

  const record: EnquiryRecord = {
    id: crypto.randomUUID(),
    reference_code: referenceCode,
    enquiry_type: data.enquiryType,
    status: "new",
    customer_name: data.customerName,
    customer_email: data.customerEmail,
    customer_phone: data.customerPhone || null,
    customer_province: data.customerProvince,
    operating_province: data.operatingProvince,
    destination_id: null,
    package_id: null,
    subject,
    travel_details: travelDetails,
    message,
    budget_range: budgetRange,
    traveller_count: travellerCount,
    departure_date: departureDate,
    return_date: returnDate,
    assigned_staff_id: null,
    internal_notes: null,
    privacy_consent: true,
    marketing_consent: data.marketingConsent,
    compliance_snapshot: {
      evaluatedAt: now,
      operatingProvince: data.operatingProvince,
      customerProvince: data.customerProvince,
      registrationStatus: profile.registration_status,
      requiresTicoReview: compliance.requiresTicoReview,
      ticoReviewNote: compliance.ticoReviewNote,
    },
    created_at: now,
    updated_at: now,
  };

  const saved = await saveEnquiry(record);

  // Send enquiry acknowledgement email (NEVER a booking confirmation!)
  const customerMail = renderEnquiryReceivedEmail({
    customerName: record.customer_name,
    referenceCode: record.reference_code,
    enquiryType: record.enquiry_type,
    operatingProvince: record.operating_province,
  });
  const customerEmailResult = await sendEmail({
    to: record.customer_email,
    subject: customerMail.subject,
    html: customerMail.html,
  });

  const adminRecipient = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (adminRecipient) {
    const adminMail = renderAdminEnquiryAlertEmail({
      referenceCode: record.reference_code,
      enquiryType: record.enquiry_type,
      customerName: record.customer_name,
      customerProvince: record.customer_province,
      operatingProvince: record.operating_province,
      requiresTicoReview: compliance.requiresTicoReview,
    });
    await sendEmail({
      to: adminRecipient,
      subject: adminMail.subject,
      html: adminMail.html,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      referenceCode: saved.record.reference_code,
      status: saved.record.status,
      persistedTo: saved.persistedTo,
      emailStatus: customerEmailResult.sent
        ? "sent"
        : customerEmailResult.dryRun
        ? "dry_run_not_configured"
        : "deferred",
      requiresTicoReview: compliance.requiresTicoReview,
      complianceNote: compliance.ticoReviewNote,
      notice:
        "Your enquiry has been received. This is NOT a confirmed booking or payment obligation.",
    },
    { status: 201 }
  );
}
