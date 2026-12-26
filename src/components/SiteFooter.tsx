import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal";
import { NewsletterForm } from "./NewsletterForm";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-ivory">
      <div className="container-editorial py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Status */}
          <div className="lg:col-span-4">
            <BrandLogo variant="light" showTagline />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/75">
              A bespoke Canadian travel planning platform built for thoughtful journeys, curated itineraries, and future live global travel integrations.
            </p>
            <div className="mt-6 rounded-2xl border border-gold/25 bg-navy-light/70 p-4 text-xs leading-relaxed text-ivory/80">
              <p className="font-semibold uppercase tracking-wider text-gold-light">
                Business &amp; Compliance Notice
              </p>
              <p className="mt-1.5">
                <strong>Registration Pending:</strong> Ali Travels &amp; Tours is a new business. Proposed primary office: Calgary, Alberta. Planned Ontario expansion is subject to applicable TICO registration and approval. We do not claim to be TICO registered, licensed, certified, insured, or accredited.
              </p>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
                <li><Link href="/destinations" className="hover:text-white">Destinations</Link></li>
                <li><Link href="/packages" className="hover:text-white">Holiday Packages</Link></li>
                <li><Link href="/flights" className="hover:text-white">Flight Enquiries</Link></li>
                <li><Link href="/hotels" className="hover:text-white">Hotel Enquiries</Link></li>
                <li><Link href="/custom-planner" className="hover:text-white">Custom Planner</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
                <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
                <li><Link href="/track-enquiry" className="hover:text-white">Track Enquiry</Link></li>
                <li><Link href="/admin" className="hover:text-white">Admin Portal</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
                Legal (Drafts)
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
                {LEGAL_DOCUMENTS.map((doc) => (
                  <li key={doc.slug}>
                    <Link href={`/legal/${doc.slug}`} className="hover:text-white">
                      {doc.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter (CASL Express Consent) */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Editorial Travel Dispatch
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">
              Receive occasional curated destination guides and platform launch updates. Express consent required; unsubscribe anytime.
            </p>
            <div className="mt-4">
              <NewsletterForm variant="dark" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ivory/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Ali Travels &amp; Tours. All rights reserved. Enquiries do not constitute confirmed bookings.</p>
          <p>Proposed Office: Calgary, Alberta · Contact placeholders configurable via Admin.</p>
        </div>
      </div>
    </footer>
  );
}
