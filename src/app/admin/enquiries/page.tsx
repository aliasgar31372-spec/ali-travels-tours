import { listEnquiries } from "@/lib/data/store";
import { formatDateDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const enquiries = await listEnquiries();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">CRM &amp; Intake</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Enquiry Management
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Review enquiries filtered by province, type, and compliance status. Updates require authenticated admin/staff MFA sessions via `PATCH /api/admin/enquiries/[id]`.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card">
        {enquiries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No enquiries submitted yet. Submit a flight, hotel, package, or custom holiday enquiry on the public site to test the pipeline.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-navy/10 bg-ivory text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Jurisdiction</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {enquiries.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-navy">{e.reference_code}</td>
                    <td className="px-4 py-3 capitalize">{e.enquiry_type.replace("_", " ")}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy">{e.customer_name}</p>
                      <p className="text-slate-500">{e.customer_email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {e.operating_province} (cust: {e.customer_province})
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold uppercase text-navy">
                        {e.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDateDisplay(e.created_at)}</td>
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
