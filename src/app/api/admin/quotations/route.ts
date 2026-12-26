import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiAccess } from "@/lib/auth/session";
import { createQuotation, listQuotations } from "@/lib/data/store";
import { generateReferenceCode } from "@/lib/utils";

const createQuotationSchema = z.object({
  enquiry_id: z.string().min(1),
  operating_province: z.enum(["AB", "ON"]),
  title: z.string().min(3).max(200),
  line_items: z.array(
    z.object({
      label: z.string().min(1),
      quantity: z.number().int().min(1),
      unitPrice: z.number().min(0),
    })
  ),
  taxes_amount: z.number().min(0).default(0),
  currency: z.string().length(3).default("CAD"),
  is_pricing_verified: z.boolean().default(false),
  valid_until: z.string().nullable().optional(),
  terms_and_conditions: z.string().max(3000).optional(),
});

export async function GET() {
  const auth = await requireAdminApiAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const quotations = await listQuotations();
  return NextResponse.json({ quotations });
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid quotation data.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const subtotal = parsed.data.line_items.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0
  );
  const total = subtotal + parsed.data.taxes_amount;

  const created = await createQuotation(
    {
      id: crypto.randomUUID(),
      quotation_number: generateReferenceCode("QTN"),
      enquiry_id: parsed.data.enquiry_id,
      operating_province: parsed.data.operating_province,
      title: parsed.data.title,
      package_details: {},
      line_items: parsed.data.line_items,
      subtotal_amount: subtotal,
      taxes_amount: parsed.data.taxes_amount,
      total_amount: total,
      currency: parsed.data.currency.toUpperCase(),
      is_pricing_verified: parsed.data.is_pricing_verified,
      valid_until: parsed.data.valid_until ?? null,
      status: "draft",
      terms_and_conditions: parsed.data.terms_and_conditions ?? null,
      sent_at: null,
      created_at: new Date().toISOString(),
    },
    auth.session.email
  );

  return NextResponse.json({ ok: true, quotation: created }, { status: 201 });
}
