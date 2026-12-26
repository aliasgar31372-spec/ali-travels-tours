export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Reservations &amp; Refunds</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Booking Management
        </h1>
      </div>
      <div className="rounded-3xl border border-dashed border-gold/60 bg-white p-10 text-center shadow-card">
        <h2 className="font-serif text-xl font-semibold text-navy">
          Phase 1 — Enquiry Only Mode
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
          No commercial bookings exist yet. Live supplier confirmation references, cancellation statuses, and refund tracking activate automatically once compliance approvals, supplier agreements (Amadeus / Travelport+), and Stripe webhooks are authorized.
        </p>
      </div>
    </div>
  );
}
