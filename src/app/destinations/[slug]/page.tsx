import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, Check, Clock, Coins, MapPin } from "lucide-react";
import { getDestinationBySlug, getPackages } from "@/lib/data/store";
import { SampleBadge } from "@/components/SampleBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found" };
  return {
    title: `${dest.name} Travel Guide`,
    description: dest.tagline,
    openGraph: { title: `${dest.name} — Ali Travels & Tours`, description: dest.tagline },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest) notFound();

  const relatedPackages = await getPackages({ destinationSlug: dest.slug });

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative h-[440px] w-full overflow-hidden bg-navy text-white">
        <Image
          src={dest.hero_image_url}
          alt={dest.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-transparent" />
        <div className="container-editorial relative flex h-full flex-col justify-end pb-12">
          <Link
            href="/destinations"
            className="mb-4 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-gold-light hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Destinations
          </Link>
          <p className="eyebrow text-gold-light">{dest.region}</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl lg:text-6xl">
            {dest.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ivory/90">{dest.tagline}</p>
        </div>
      </section>

      {/* Essential Quick Facts */}
      <section className="border-b border-navy/10 bg-white">
        <div className="container-editorial grid gap-6 py-7 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-5 w-5 text-gold-dark" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Best Time to Visit
              </p>
              <p className="mt-0.5 text-sm font-medium text-navy">{dest.best_time_to_visit}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 text-gold-dark" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Ideal Duration
              </p>
              <p className="mt-0.5 text-sm font-medium text-navy">{dest.ideal_duration}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Coins className="mt-0.5 h-5 w-5 text-gold-dark" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Currency Reference
              </p>
              <p className="mt-0.5 text-sm font-medium text-navy">{dest.currency_note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Body Content */}
      <div className="container-editorial grid gap-12 py-16 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-8">
          <section>
            <p className="eyebrow">Destination Overview</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-navy">
              Experiencing {dest.name}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">{dest.overview}</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-navy">Travel Highlights</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {dest.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-start gap-2.5 rounded-2xl border border-navy/10 bg-white p-4 text-sm text-navy"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-dark" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-navy">Key Attractions</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {dest.attractions.map((a) => (
                <div
                  key={a.name}
                  className="rounded-2xl border border-navy/10 bg-white p-5 shadow-card"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{a.area || dest.name}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-navy">{a.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-navy">Suggested Itinerary</h2>
              <SampleBadge label="Illustrative Framework" />
            </div>
            <ol className="mt-6 space-y-4">
              {dest.suggested_itinerary.map((day) => (
                <li
                  key={day.day}
                  className="flex gap-4 rounded-2xl border border-navy/10 bg-white p-5"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-gold-light">
                    D{day.day}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-navy">{day.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{day.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Sidebar CTA & Packages */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl bg-navy p-7 text-white shadow-editorial">
            <p className="eyebrow text-gold-light">Plan This Destination</p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              Request a {dest.name} Enquiry
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-ivory/80">
              Non-binding enquiry review tailored to your departure city, travel dates, and budget. No online payment or booking confirmation is created here.
            </p>
            <div className="mt-6 space-y-2.5">
              <Link
                href={`/custom-planner?destination=${encodeURIComponent(dest.name)}`}
                className="btn-gold w-full"
              >
                Customize {dest.name} Trip
              </Link>
              <Link
                href={`/flights?to=${encodeURIComponent(dest.name)}`}
                className="btn-outline w-full border-white/25 text-white hover:bg-white/10"
              >
                Flight Enquiry
              </Link>
              <Link
                href={`/hotels?destination=${encodeURIComponent(dest.name)}`}
                className="btn-outline w-full border-white/25 text-white hover:bg-white/10"
              >
                Hotel Enquiry
              </Link>
            </div>
          </div>

          {relatedPackages.length > 0 ? (
            <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-lg font-semibold text-navy">
                  Package Concepts
                </h3>
                <SampleBadge label="Sample" />
              </div>
              <div className="mt-4 space-y-3">
                {relatedPackages.map((pkg) => (
                  <Link
                    key={pkg.id}
                    href={`/packages/${pkg.slug}`}
                    className="block rounded-2xl border border-navy/10 p-4 transition hover:border-gold"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                      {pkg.duration_days} Days · {pkg.category}
                    </p>
                    <p className="mt-1 font-serif text-base font-semibold text-navy">
                      {pkg.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Quote on enquiry</p>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
