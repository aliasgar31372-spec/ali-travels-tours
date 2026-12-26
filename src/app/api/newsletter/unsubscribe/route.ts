import { NextResponse } from "next/server";
import { unsubscribeNewsletter } from "@/lib/data/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token")?.trim();
  if (!token) {
    return NextResponse.json(
      { error: "Missing unsubscribe token." },
      { status: 400 }
    );
  }

  const ok = await unsubscribeNewsletter(token);
  if (!ok) {
    return NextResponse.json(
      { error: "Unsubscribe token not found or already invalid." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "You have been unsubscribed from Ali Travels & Tours communications.",
  });
}
