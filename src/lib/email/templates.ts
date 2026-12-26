function layout(title: string, badge: string, bodyHtml: string, footerNote: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F3;font-family:Inter,Arial,sans-serif;color:#101C35;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F3;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #EAE3D2;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#101C35;padding:28px 32px;text-align:left;">
              <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#C7A66A;">${escapeHtml(badge)}</p>
              <h1 style="margin:8px 0 0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#FFFFFF;">Ali Travels &amp; Tours</h1>
              <p style="margin:4px 0 0;font-size:12px;color:#DAC08E;font-style:italic;">Your Journey, Our Passion.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:14px;line-height:1.65;color:#101C35;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F3EFE6;padding:20px 32px;font-size:11px;line-height:1.5;color:#475569;border-top:1px solid #EAE3D2;">
              <p style="margin:0 0 6px;">${escapeHtml(footerNote)}</p>
              <p style="margin:0;">Ali Travels &amp; Tours — New business, registration pending (Proposed primary location: Calgary, Alberta). Planned Ontario expansion remains subject to applicable TICO registration and approval.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function renderEnquiryReceivedEmail(params: {
  customerName: string;
  referenceCode: string;
  enquiryType: string;
  operatingProvince: string;
}) {
  const subject = `Enquiry Received — ${params.referenceCode} | Ali Travels & Tours`;
  const html = layout(
    subject,
    "Enquiry Acknowledgement",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;color:#101C35;">Thank you, ${escapeHtml(params.customerName)}.</h2>
     <p style="margin:0 0 16px;">We have received your <strong>${escapeHtml(params.enquiryType.replace("_", " "))}</strong> enquiry. Your reference code is:</p>
     <div style="background:#FAF8F3;border:1px solid #C7A66A;border-radius:8px;padding:16px 20px;margin:0 0 20px;">
       <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#64748B;">Enquiry Reference</p>
       <p style="margin:4px 0 0;font-size:22px;font-weight:700;letter-spacing:0.08em;color:#101C35;">${escapeHtml(params.referenceCode)}</p>
     </div>
     <p style="margin:0 0 12px;"><strong>Important Notice:</strong> This email acknowledges receipt of your enquiry only. It is <strong>NOT</strong> a confirmed booking, ticket, or payment receipt.</p>
     <p style="margin:0;">Operating jurisdiction recorded: <strong>${escapeHtml(params.operatingProvince)}</strong>.</p>`,
    "This is an enquiry acknowledgement only — not a travel booking confirmation."
  );
  return { subject, html };
}

export function renderAdminEnquiryAlertEmail(params: {
  referenceCode: string;
  enquiryType: string;
  customerName: string;
  customerProvince: string;
  operatingProvince: string;
  requiresTicoReview: boolean;
}) {
  const subject = `[New Enquiry] ${params.referenceCode} (${params.enquiryType}) — ${params.operatingProvince}`;
  const html = layout(
    subject,
    "Admin Notification",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;">New Travel Enquiry Received</h2>
     <p style="margin:0 0 8px;"><strong>Reference:</strong> ${escapeHtml(params.referenceCode)}</p>
     <p style="margin:0 0 8px;"><strong>Type:</strong> ${escapeHtml(params.enquiryType)}</p>
     <p style="margin:0 0 8px;"><strong>Customer:</strong> ${escapeHtml(params.customerName)} (${escapeHtml(params.customerProvince)})</p>
     <p style="margin:0 0 8px;"><strong>Operating Province:</strong> ${escapeHtml(params.operatingProvince)}</p>
     ${
       params.requiresTicoReview
         ? `<p style="margin:12px 0 0;padding:12px;background:#FFF7ED;border-left:4px solid #C7A66A;"><strong>Compliance Review Flag:</strong> Ontario/TICO applicability should be reviewed before quoting commercially.</p>`
         : ""
     }`,
    "Internal administrative alert."
  );
  return { subject, html };
}

export function renderQuotationEmail(params: {
  customerName: string;
  quotationNumber: string;
  title: string;
  totalFormatted: string;
  validUntil?: string | null;
  isPricingVerified: boolean;
}) {
  const subject = `Quotation ${params.quotationNumber} — ${params.title}`;
  const html = layout(
    subject,
    "Travel Quotation",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;">Prepared for ${escapeHtml(params.customerName)}</h2>
     <p style="margin:0 0 12px;">Quotation <strong>${escapeHtml(params.quotationNumber)}</strong> for <strong>${escapeHtml(params.title)}</strong>:</p>
     <p style="margin:0 0 8px;"><strong>Estimated Total:</strong> ${escapeHtml(params.totalFormatted)} ${params.isPricingVerified ? "(Verified)" : "(Indicative — Subject to Verification)"}</p>
     <p style="margin:0 0 16px;"><strong>Valid Until:</strong> ${escapeHtml(params.validUntil || "To be confirmed")}</p>
     <p style="margin:0;">This quotation does not confirm a reservation or trigger payment.</p>`,
    "Fares and availability remain subject to change until formally confirmed by the supplier."
  );
  return { subject, html };
}

export function renderBookingConfirmedEmail(params: {
  customerName: string;
  bookingReference: string;
  supplierConfirmationRef: string;
}) {
  const subject = `Booking Confirmed — ${params.bookingReference} | Supplier Ref ${params.supplierConfirmationRef}`;
  const html = layout(
    subject,
    "Verified Supplier Confirmation",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;">Your Booking Is Confirmed</h2>
     <p style="margin:0 0 12px;">Dear ${escapeHtml(params.customerName)}, your reservation has been verified with the supplier.</p>
     <p style="margin:0 0 6px;"><strong>Booking Reference:</strong> ${escapeHtml(params.bookingReference)}</p>
     <p style="margin:0;"><strong>Supplier Confirmation Ref:</strong> ${escapeHtml(params.supplierConfirmationRef)}</p>`,
    "Issued strictly following verified supplier confirmation."
  );
  return { subject, html };
}

export function renderCancellationEmail(params: {
  customerName: string;
  bookingReference: string;
  reason?: string;
}) {
  const subject = `Cancellation Update — ${params.bookingReference}`;
  const html = layout(
    subject,
    "Cancellation Notice",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;">Cancellation Update</h2>
     <p style="margin:0 0 8px;">Dear ${escapeHtml(params.customerName)}, booking <strong>${escapeHtml(params.bookingReference)}</strong> has a cancellation status update.</p>
     <p style="margin:0;"><strong>Details:</strong> ${escapeHtml(params.reason || "Processed per applicable supplier terms.")}</p>`,
    "Refer to your original written booking terms for cancellation conditions."
  );
  return { subject, html };
}

export function renderRefundStatusEmail(params: {
  customerName: string;
  bookingReference: string;
  refundStatus: string;
  amountFormatted: string;
}) {
  const subject = `Refund Status — ${params.bookingReference}`;
  const html = layout(
    subject,
    "Refund Notification",
    `<h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;">Refund Status Update</h2>
     <p style="margin:0 0 8px;">Dear ${escapeHtml(params.customerName)},</p>
     <p style="margin:0 0 6px;"><strong>Booking Reference:</strong> ${escapeHtml(params.bookingReference)}</p>
     <p style="margin:0 0 6px;"><strong>Status:</strong> ${escapeHtml(params.refundStatus)}</p>
     <p style="margin:0;"><strong>Amount:</strong> ${escapeHtml(params.amountFormatted)}</p>`,
    "Refund timing depends on the supplier and original payment institution."
  );
  return { subject, html };
}
