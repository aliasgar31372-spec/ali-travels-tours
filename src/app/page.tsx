import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Globe2,
  ShieldCheck,
  Sparkles,
  Plane,
  Hotel,
  Map,
} from "lucide-react";
import {
  getDestinations,
  getPackages,
  getVerifiedTestimonials,
} from "@/lib/data/store";
import { PACKAGE_CATEGORIES } from "@/lib/data/packages";
import { DestinationSearchBar } from "@/components/DestinationSearchBar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SampleBadge } from "@/components/SampleBadge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [destinations, featuredPackages, testimonials] = await Promise.all([
    getDestinations(),
    getPackages({ featuredOnly: true }),
    getVerifiedTestimonials(),
  ]);

  const popularDestinations = destinations.filter((d) => d.is_popular).slice(0, 6);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=2000&q=80"
            alt="Turquoise glacial lake framed by the Canadian Rocky Mountains"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/75 via-navy/60 to-navy" />
        </div>

        <div className="container-editorial relative py-24 sm:py-32 lg:py-36">
          <div className="mx-auto max-w-4xl text-center">
            <p className="eyebrow text-gold-light">
              Ali Travels &amp; Tours · Your Journey, Our Passion
            </p>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-[64px]">
              Explore the World.
              <span className="block text-gold-light">Experience More.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
              Thoughtfully curated international journeys, flight and hotel enquiries, and bespoke holiday itineraries — designed with editorial care from our proposed home in Calgary, Alberta.
            </p>

            <div className="mt-10">
              <DestinationSearchBar
                destinations={destinations.map((d) => ({
                  slug: d.slug,
                  name: d.name,
                }))}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-ivory/80">
              <Link
                href="/flights"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur transition hover:border-gold/60 hover:bg-white/15"
              >
                <Plane className="h-3.5 w-3.5 text-gold-light" />
                Flight Enquiries
              </Link>
              <Link
                href="/hotels"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur transition hover:border-gold/60 hover:bg-white/15"
              >
                <Hotel className="h-3.5 w-3.5 text-gold-light" />
                Hotel Enquiries
              </Link>
              <Link
                href="/custom-planner"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur transition hover:border-gold/60 hover:bg-white/15"
              >
                <Map className="h-3.5 w-3.5 text-gold-light" />
                Custom Holiday Planner
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOLIDAY PACKAGE DISCOVERY CATEGORIES */}
      <section className="container-editorial py-20 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Holiday Styles</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
              Journeys Shaped Around You
            </h2>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition hover:text-gold-dark"
          >
            Browse all packages <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGE_CATEGORIES.slice(0, 7).map((cat) => (
            <Link
              key={cat.value}
              href={`/packages?category=${cat.value}`}
              className="group rounded-2xl border border-navy/10 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-gold/60"
            >
              <p className="font-serif text-lg font-semibold text-navy group-hover:text-gold-dark">
                {cat.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {cat.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-turquoise-dark">
                Explore <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
          <Link
            href="/custom-planner"
            className="flex flex-col justify-between rounded-2xl bg-navy p-6 text-white shadow-card transition hover:bg-navy-light"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                Bespoke Design
              </p>
              <p className="mt-2 font-serif text-lg font-semibold">
                Design Your Own Itinerary
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                Tell us your destinations, dates, and travel rhythm for a personalized enquiry review.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-light">
              Open Planner <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Signature Atlas</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
                Popular Destinations
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Explore 13 curated destination guides spanning North America, Europe, the Middle East, Asia, and Oceania.
              </p>
            </div>
            <Link href="/destinations" className="btn-outline px-5 py-2.5 text-xs">
              View All {destinations.length} Destinations
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {popularDestinations.map((dest) => (
              <Link
                key={dest.id}
                href={`/destinations/${dest.slug}`}
                className="group relative overflow-hidden rounded-3xl bg-navy shadow-card"
              >
                <div className="relative h-80 w-full">
                  <Image
                    src={dest.hero_image_url}
                    alt={`${dest.name} — ${dest.region}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                    {dest.region}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ivory/80">
                    {dest.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED SAMPLE EXPERIENCES */}
      <section className="container-editorial py-20 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Curated Concepts</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
              Featured Travel Experiences
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              These sample portfolio itineraries illustrate our planning quality. Commercial pricing and live availability are provided only on verified quotations following enquiry.
            </p>
          </div>
          <SampleBadge label="Sample Portfolio Data" />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featuredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-card"
            >
              <div className="relative h-52 w-full bg-navy">
                <Image
                  src={pkg.image_url}
                  alt={pkg.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover"
                />
                <div className="absolute left-3 top-3">
                  <SampleBadge label="Sample" className="bg-white/95" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                  {pkg.destination_name} · {pkg.duration_days} Days
                </p>
                <h3 className="mt-1.5 font-serif text-lg font-semibold text-navy">
                  {pkg.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {pkg.summary}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-navy/10 pt-4">
                  <span className="text-xs font-medium text-slate-500">
                    Quote on enquiry
                  </span>
                  <Link
                    href={`/packages/${pkg.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-gold-dark"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-navy py-20 text-white lg:py-24">
        <div className="container-editorial">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold-light">Our Philosophy</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Why Plan With Ali Travels &amp; Tours
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Compass,
                title: "Bespoke Curation",
                desc: "Every itinerary begins with your pace, seasonal timing, and interests — never rigid mass-market templates.",
              },
              {
                icon: ShieldCheck,
                title: "Compliance-First Architecture",
                desc: "Dual-jurisdiction safeguards designed for Alberta and future Ontario (TICO) regulatory requirements.",
              },
              {
                icon: Globe2,
                title: "Future Live Connectivity",
                desc: "Built on a modular adapter architecture prepared for authorized Amadeus, Travelport+, and Stripe integrations.",
              },
              {
                icon: Sparkles,
                title: "Transparent Process",
                desc: "Honest distinction between enquiries, sample portfolio concepts, verified quotations, and confirmed supplier bookings.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-navy-light/60 p-6"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold-light">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (STRICTLY VERIFIED ONLY) */}
      <section className="container-editorial py-20 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Verified Traveller Voices</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
            Customer Testimonials
          </h2>

          {testimonials.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-3xl border border-navy/10 bg-white p-6 text-left shadow-card"
                >
                  <p className="font-serif text-base leading-relaxed text-navy">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 text-xs font-semibold text-gold-dark">
                    {t.author_name}
                    {t.author_location ? ` · ${t.author_location}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-gold/60 bg-white p-8 sm:p-10">
              <p className="font-serif text-xl text-navy">
                Verified Reviews Coming After Launch
              </p>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                Because Ali Travels &amp; Tours is a new business with registration pending, we publish <strong>only genuine, verified customer reviews</strong> once completed journeys are submitted and approved through our administration console. We never display fabricated testimonials.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* NEWSLETTER & CONTACT CTA */}
      <section className="bg-ivory-warm py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow">Begin the Conversation</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
              Ready to Outline Your Next Journey?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Submit a non-binding flight, hotel, package, or custom holiday enquiry. Our team reviews every request individually.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/custom-planner" className="btn-primary">
                Start Custom Planner
              </Link>
              <Link href="/contact" className="btn-outline">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-navy/10 bg-white p-7 shadow-card lg:col-span-6">
            <p className="eyebrow">Newsletter Dispatch</p>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-navy">
              Stay Updated on Launch &amp; Destination Guides
            </h3>
            <p className="mt-2 mb-4 text-xs text-slate-600">
              CASL-compliant express consent required. Unsubscribe with one click anytime.
            </p>
            <NewsletterForm variant="light" />
          </div>
        </div>
      </section>
    </div>
  );
}
