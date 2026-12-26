import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Compass, HeartHandshake, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The vision, values, and compliance-first travel philosophy behind Ali Travels & Tours — proposed primary office in Calgary, Alberta.",
};

export default function AboutPage() {
  return (
    <div>
      <section className="bg-navy py-20 text-white lg:py-24">
        <div className="container-editorial grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow text-gold-light">Our Story</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              Crafted for Travellers Who Value Substance Over Noise
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/85">
              Ali Travels &amp; Tours is a new Canadian travel agency platform currently in its pre-registration foundation stage. Proposed to operate primarily from Calgary, Alberta — with planned future expansion to Ontario subject to applicable TICO registration and approval — our platform unites warm, editorial trip curation with disciplined engineering and legal transparency.
            </p>
          </div>
          <div className="relative h-72 overflow-hidden rounded-3xl lg:col-span-5 lg:h-80">
            <Image
              src="https://images.unsplash.com/photo-1519832979-6fa011b87667?auto=format&fit=crop&w=1200&q=80"
              alt="Alpine lake scenery in Alberta, Canada"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="container-editorial py-20">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: Compass,
              title: "Thoughtful Pacing",
              desc: "Rather than rushing through checklists, we design balanced itineraries around seasonal light, regional rail links, and restful stays.",
            },
            {
              icon: ShieldCheck,
              title: "Integrity & Compliance",
              desc: "We never exaggerate licensing, fabricate availability, or publish unverified reviews. Commercial booking and payment capabilities stay locked until legally approved.",
            },
            {
              icon: HeartHandshake,
              title: "Built to Grow Responsibly",
              desc: "Starting with personal, non-binding enquiries today, our modular platform is engineered for authorized Amadeus, Travelport+, and Stripe integrations tomorrow.",
            },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="rounded-3xl border border-navy/10 bg-white p-7 shadow-card"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold-light">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-serif text-xl font-semibold text-navy">{v.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 rounded-3xl border border-gold/40 bg-gold-soft/50 p-8 sm:p-10">
          <p className="eyebrow">Current Business Status</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-navy">
            Registration Pending — Transparent Pre-Launch Foundation
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
            Ali Travels &amp; Tours is not yet registered, TICO registered, licensed, certified, insured, or accredited. Official legal names, office addresses, phone numbers, and registration identifiers are strictly configurable through our protected administration portal and will be published only after verification.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/custom-planner" className="btn-primary text-xs">
              Start a Travel Enquiry
            </Link>
            <Link href="/contact" className="btn-outline text-xs">
              Contact Placeholders &amp; Form
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
