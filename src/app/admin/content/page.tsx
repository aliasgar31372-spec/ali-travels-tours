import { getDestinations, getPackages } from "@/lib/data/store";
import { SampleBadge } from "@/components/SampleBadge";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [destinations, packages] = await Promise.all([
    getDestinations(),
    getPackages(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content Management</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
          Destinations &amp; Packages CMS
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Manage destinations, itineraries, images, sample vs commercial package flags, and verified testimonials in Supabase.
        </p>
      </div>

      <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card">
        <h2 className="font-serif text-xl font-semibold text-navy">
          Destinations ({destinations.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d) => (
            <div key={d.id} className="rounded-2xl border border-navy/10 bg-ivory/60 p-3.5 text-xs">
              <p className="font-semibold text-navy">{d.name}</p>
              <p className="text-slate-500">{d.region} · /destinations/{d.slug}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-navy">
            Packages ({packages.length})
          </h2>
          <SampleBadge label="All Sample Portfolio" />
        </div>
        <div className="mt-4 space-y-2.5 text-xs">
          {packages.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy/10 bg-ivory/60 p-3.5"
            >
              <div>
                <p className="font-semibold text-navy">{p.title}</p>
                <p className="text-slate-500">
                  {p.destination_name} · {p.category} · {p.duration_days} days
                </p>
              </div>
              <span className="rounded-full bg-gold-soft px-3 py-1 text-[10px] font-semibold uppercase text-navy">
                {p.is_sample ? "Sample" : "Commercial"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
