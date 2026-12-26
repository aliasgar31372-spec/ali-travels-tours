import { listEnquiries } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const enquiries = await listEnquiries();
  const customersMap = new Map<
    string,
    { name: string; email: string; province: string; count: number }
  >();
  for (const e of enquiries) {
    const key = e.customer_email.toLowerCase();
    const prev = customersMap.get(key);
    customersMap.set(key, {
      name: e.customer_name,
      email: e.customer_email,
      province: e.customer_province,
      count: (prev?.count ?? 0) + 1,
    });
  }
  const customers = Array.from(customersMap.values());

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Directory</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Customer Management
        </h1>
      </div>
      <div className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card">
        {customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No customer records yet. Submitted enquiries will populate customer histories automatically in Supabase.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-navy/10 bg-ivory text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Province</th>
                <th className="px-4 py-3">Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {customers.map((c) => (
                <tr key={c.email}>
                  <td className="px-4 py-3 font-medium text-navy">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email}</td>
                  <td className="px-4 py-3">{c.province}</td>
                  <td className="px-4 py-3 font-semibold text-navy">{c.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
