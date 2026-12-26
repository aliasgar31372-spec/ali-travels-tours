import { listAuditLogs } from "@/lib/data/store";
import { formatDateDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const logs = await listAuditLogs(100);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Security &amp; Accountability</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Compliance Audit History
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Append-only ledger recording every compliance change, kill switch toggle, enquiry status transition, and quotation event.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-navy/10 bg-ivory text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Province</th>
                <th className="px-4 py-3">Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-slate-500">{formatDateDisplay(log.created_at)}</td>
                  <td className="px-4 py-3 font-mono text-navy">{log.action}</td>
                  <td className="px-4 py-3">{log.entity_type}</td>
                  <td className="px-4 py-3">{log.province || "GLOBAL"}</td>
                  <td className="px-4 py-3 text-slate-600">{log.actor_email || "system"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
