import Link from "next/link";
import { ShieldAlert, LayoutDashboard, Inbox, FileText, Scale, Globe2, History, Users, Briefcase } from "lucide-react";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/quotations", label: "Quotations", icon: FileText },
  { href: "/admin/bookings", label: "Bookings", icon: Briefcase },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/content", label: "Content CMS", icon: Globe2 },
  { href: "/admin/compliance", label: "Compliance", icon: Scale },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History },
];

export default async function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();
  const session = configured ? await getAuthenticatedSession() : null;

  return (
    <div className="min-h-[80vh] bg-ivory">
      <div className="container-editorial py-8 lg:py-10">
        {!configured ? (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Admin Read-Only Preview:</strong> Supabase Auth is not connected yet. All administrative write APIs fail closed (`503`) until `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and admin MFA accounts are configured.
            </p>
          </div>
        ) : !session ? (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-navy/15 bg-white p-4 text-xs text-navy">
            <span>Sign in with an administrator or staff account (MFA required) to manage live records.</span>
            <Link href="/admin/login" className="btn-primary px-4 py-2 text-xs">
              Go to Login
            </Link>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="rounded-3xl bg-navy p-5 text-white shadow-card">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                Private Console
              </p>
              <h2 className="mt-1 px-3 font-serif text-xl font-semibold">
                Admin Dashboard
              </h2>
              <nav aria-label="Admin navigation" className="mt-5 space-y-1">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ivory/80 transition hover:bg-navy-light hover:text-white"
                    >
                      <Icon className="h-4 w-4 text-gold-light" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-5 border-t border-white/10 px-3 pt-4 text-[11px] text-ivory/65">
                {session ? (
                  <p>
                    Signed in: <strong className="text-white">{session.email}</strong> ({session.role}, {session.aal.toUpperCase()})
                  </p>
                ) : (
                  <Link href="/admin/login" className="text-gold-light hover:underline">
                    Admin Sign In →
                  </Link>
                )}
              </div>
            </div>
          </aside>

          <section className="lg:col-span-9">{children}</section>
        </div>
      </div>
    </div>
  );
}
