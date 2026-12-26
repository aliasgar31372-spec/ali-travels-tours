import { listQuotations } from "@/lib/data/store";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminQuotationsPage() {
  const quotations = await listQuotations();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Verified Pricing</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Quotation Management
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Create itemized quotations with explicit verified-pricing flags and validity dates via `POST /api/admin/quotations`.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card">
        {quotations.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No quotations created yet. Quotations must carry verified supplier pricing and validity dates before commercial confirmation.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-navy/10 bg-ivory text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Quotation #</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Verified?</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {quotations.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-navy">{q.quotation_number}</td>
                    <td className="px-4 py-3">{q.title}</td>
                    <td className="px-4 py-3">{formatCurrency(q.total_amount, q.currency)}</td>
                    <td className="px-4 py-3">{q.is_pricing_verified ? "Yes" : "Indicative"}</td>
                    <td className="px-4 py-3 uppercase">{q.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
