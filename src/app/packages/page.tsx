import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Info } from "lucide-react";
import { getPackages } from "@/lib/data/store";
import { PACKAGE_CATEGORIES } from "@/lib/data/packages";
import { SampleBadge } from "@/components/SampleBadge";
import { cn, formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Holiday Packages",
  description:
    "Explore sample portfolio holiday packages across family, honeymoon, luxury, adventure, group, cultural, and customized vacation categories.",
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "all" } = await searchParams;
  const packages = await getPackages({ category });

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="eyebrow">Holiday Collection</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
            Holiday Packages
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Browse curated itinerary concepts across seven travel styles. Every itinerary can be adapted to your departure city, dates, and accommodation preferences.
          </p>
        </div>
        <SampleBadge label="Sample Portfolio Offers" />
      </div>

      {/* Clear Sample vs Commercial Notice */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold-soft/70 p-4 text-xs leading-relaxed text-navy">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
        <p>
          <strong>Important Notice:</strong> Packages currently shown are <strong>sample portfolio concepts</strong> prepared to demonstrate itinerary structure and enquiry workflows. They are not live commercial offers, confirmed inventory, or verified pricing. Actual pricing and availability are quoted strictly upon enquiry.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/packages"
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition",
            category === "all"
              ? "bg-navy text-white"
              : "border border-navy/15 bg-white text-navy hover:border-gold"
          )}
        >
          All Categories
        </Link>
        {PACKAGE_CATEGORIES.map((cat) => (
          <Link
            key={cat.value}
            href={`/packages?category=${cat.value}`}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition",
              category === cat.value
                ? "bg-navy text-white"
                : "border border-navy/15 bg-white text-navy hover:border-gold"
            )}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {/* Package Grid */}
      <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <article
            key={pkg.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card"
          >
            <div className="relative h-56 w-full bg-navy">
              <Image
                src={pkg.image_url}
                alt={pkg.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                {pkg.is_sample ? (
                  <SampleBadge label="Sample" className="bg-white/95" />
                ) : null}
                <span className="rounded-full bg-navy/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                  {pkg.category}
                </span>
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                {pkg.destination_name} · {pkg.duration_days} Days / {pkg.duration_nights} Nights
              </p>
              <h2 className="mt-2 font-serif text-xl font-semibold text-navy">
                {pkg.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {pkg.summary}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-navy/10 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    {pkg.is_price_verified ? "Verified Rate" : "Status"}
                  </p>
                  <p className="text-sm font-semibold text-navy">
                    {pkg.is_price_verified
                      ? formatCurrency(pkg.price_amount, pkg.price_currency)
                      : "Enquiry Only"}
                  </p>
                </div>
                <Link href={`/packages/${pkg.slug}`} className="btn-primary px-4 py-2 text-xs">
                  View &amp; Enquire <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
