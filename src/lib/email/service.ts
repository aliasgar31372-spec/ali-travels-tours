import { Resend } from "resend";
import { renderBookingConfirmedEmail } from "./templates";

export interface EmailSendResult {
  sent: boolean;
  dryRun: boolean;
  providerId?: string;
  reason?: string;
}

export function isResendConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.RESEND_FROM_EMAIL?.trim()
  );
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !from) {
    return {
      sent: false,
      dryRun: true,
      reason: "RESEND_API_KEY or RESEND_FROM_EMAIL not configured (dry-run).",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (error) {
      return { sent: false, dryRun: false, reason: error.message };
    }
    return { sent: true, dryRun: false, providerId: data?.id };
  } catch (err) {
    return {
      sent: false,
      dryRun: false,
      reason: err instanceof Error ? err.message : "Email dispatch failed.",
    };
  }
}

/**
 * HARD GUARD: Never allow sending a booking confirmation email without a verified
 * supplier confirmation reference.
 */
export async function sendVerifiedBookingConfirmation(params: {
  to: string;
  customerName: string;
  bookingReference: string;
  supplierConfirmationRef: string;
  isSupplierVerified: boolean;
}): Promise<EmailSendResult> {
  if (!params.isSupplierVerified || !params.supplierConfirmationRef.trim()) {
    throw new Error(
      "Cannot send a booking confirmation email without a verified supplier confirmation reference."
    );
  }
  const { subject, html } = renderBookingConfirmedEmail(params);
  return sendEmail({ to: params.to, subject, html });
}
