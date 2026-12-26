import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getDestinations } from "@/lib/data/store";

export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Explore curated destination guides across Canada, USA, UK, France, Switzerland, Italy, Türkiye, UAE, India, Japan, Thailand, Maldives, and Australia.",
};

export default async function DestinationsPage() {
  const destinations = await getDestinations();

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Global Atlas</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Destinations Worth Lingering In
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Discover 13 hand-curated destination guides featuring seasonal recommendations, highlights, attractions, and suggested pacing frameworks ready for custom enquiries.
        </p>
      </div>

      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((dest) => (
          <Link
            key={dest.id}
            href={`/destinations/${dest.slug}`}
            className="group flex flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card transition hover:-translate-y-1 hover:border-gold/60"
          >
            <div className="relative h-60 w-full overflow-hidden bg-navy">
              <Image
                src={dest.hero_image_url}
                alt={dest.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                <span>{dest.region}</span>
                <span className="text-slate-500">{dest.ideal_duration}</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-navy group-hover:text-gold-dark">
                {dest.name}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {dest.tagline}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-navy">
                Explore guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
