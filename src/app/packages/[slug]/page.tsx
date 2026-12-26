import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check, X } from "lucide-react";
import { getPackageBySlug } from "@/lib/data/store";
import { SampleBadge } from "@/components/SampleBadge";
import { PackageEnquiryForm } from "@/components/forms/PackageEnquiryForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return { title: "Package Not Found" };
  return { title: pkg.title, description: pkg.summary };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) notFound();

  return (
    <div className="container-editorial py-12 lg:py-16">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy/70 hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Holiday Packages
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-8 lg:col-span-7">
          <div className="relative h-80 overflow-hidden rounded-3xl bg-navy sm:h-[400px]">
            <Image
              src={pkg.image_url}
              alt={pkg.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {pkg.is_sample ? <SampleBadge label="Sample Portfolio Concept" /> : null}
              <span className="rounded-full bg-navy/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy">
                {pkg.category}
              </span>
              <span className="rounded-full bg-turquoise-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-turquoise-dark">
                {pkg.availability_status.replace("_", " ")}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold text-navy sm:text-4xl">
              {pkg.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-gold-dark">
              {pkg.destination_name} · {pkg.duration_days} Days / {pkg.duration_nights} Nights · Pricing:{" "}
              {pkg.is_price_verified ? `${pkg.price_amount} ${pkg.price_currency}` : "Quoted upon enquiry (unverified sample)"}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-700">{pkg.description}</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="font-serif text-lg font-semibold text-navy">Inclusions</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {pkg.inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-dark" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="font-serif text-lg font-semibold text-navy">Exclusions</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {pkg.exclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-navy">Sample Itinerary</h2>
            <ol className="mt-4 space-y-3">
              {pkg.itinerary.map((day) => (
                <li
                  key={day.day}
                  className="flex gap-4 rounded-2xl border border-navy/10 bg-white p-4"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-gold-light">
                    D{day.day}
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-semibold text-navy">{day.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-600">{day.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right column — Enquiry Form */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-8">
            <p className="eyebrow">Package Enquiry</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-navy">
              Enquire About This Concept
            </h2>
            <p className="mt-2 mb-6 text-xs leading-relaxed text-slate-600">
              Submitting this form creates a non-binding enquiry only. No passport details or payment information are collected.
            </p>
            <PackageEnquiryForm
              packageId={pkg.id}
              packageSlug={pkg.slug}
              packageTitle={pkg.title}
              destinationSlug={pkg.destination_slug}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
