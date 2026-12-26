import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiAccess } from "@/lib/auth/session";
import { updateEnquiryStatus } from "@/lib/data/store";

const patchSchema = z.object({
  status: z
    .enum([
      "new",
      "in_review",
      "quoted",
      "awaiting_customer",
      "confirmed",
      "closed_won",
      "closed_lost",
      "cancelled",
    ])
    .optional(),
  internal_notes: z.string().max(4000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const updated = await updateEnquiryStatus(id, parsed.data, auth.session.email);
  if (!updated) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, enquiry: updated });
}
