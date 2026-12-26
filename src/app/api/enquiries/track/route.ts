import { NextResponse } from "next/server";
import { findEnquiryByReferenceAndEmail } from "@/lib/data/store";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";
import { enquiryTrackSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIdentifier(request.headers);
  const rate = checkRateLimit(`track:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryTrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter both a valid reference code and email address." },
      { status: 400 }
    );
  }

  const found = await findEnquiryByReferenceAndEmail(
    parsed.data.referenceCode,
    parsed.data.email
  );

  if (!found) {
    return NextResponse.json(
      { error: "No matching enquiry was found for that reference code and email." },
      { status: 404 }
    );
  }

  // Return strictly sanitized customer-facing summary (no internal notes)
  return NextResponse.json({
    ok: true,
    enquiry: {
      referenceCode: found.reference_code,
      enquiryType: found.enquiry_type,
      status: found.status,
      subject: found.subject,
      operatingProvince: found.operating_province,
      departureDate: found.departure_date,
      returnDate: found.return_date,
      travellerCount: found.traveller_count,
      createdAt: found.created_at,
      updatedAt: found.updated_at,
      isConfirmedBooking: false,
      notice:
        "Enquiry status updates reflect our review progress. Only a verified supplier confirmation constitutes a confirmed booking.",
    },
  });
}
