import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Send an enquiry to Ali Travels & Tours. Official business telephone, email, and office address details are placeholders pending registration.",
};

export default function ContactPage() {
  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Get In Touch</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Contact Ali Travels &amp; Tours
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Have a question about an upcoming journey, platform partnership, or future availability? Send us a message using the form below.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Placeholder Details */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl bg-navy p-7 text-white shadow-editorial">
            <p className="eyebrow text-gold-light">Configurable Contact Information</p>
            <p className="mt-2 text-xs leading-relaxed text-ivory/75">
              Because Ali Travels &amp; Tours is a new business with registration pending, actual contact credentials are intentionally withheld as placeholders until officially verified.
            </p>

            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-light">Business Telephone</p>
                  <p className="mt-0.5 text-ivory/90">[Placeholder — To Be Confirmed]</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-light">Business Email</p>
                  <p className="mt-0.5 text-ivory/90">[Placeholder — To Be Confirmed]</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-turquoise" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-turquoise">WhatsApp Integration</p>
                  <p className="mt-0.5 text-ivory/80">
                    Ready to link once an official business WhatsApp number is configured in site settings.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-light">Operating Jurisdictions</p>
                  <p className="mt-0.5 text-ivory/90">
                    <strong>Alberta (Proposed Primary):</strong> [Calgary Address Pending Registration]
                  </p>
                  <p className="mt-2 text-ivory/80">
                    <strong>Ontario (Planned Expansion):</strong> [Address Pending TICO Approval]
                  </p>
                </div>
              </li>
            </ul>

            <div className="mt-7 border-t border-white/10 pt-5 text-xs text-ivory/70">
              <p className="font-semibold uppercase tracking-wider text-gold-light">Social Channels</p>
              <p className="mt-1.5">Instagram · Facebook · LinkedIn (links activate once official accounts are verified).</p>
            </div>
          </div>
        </aside>

        {/* Contact Form */}
        <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-10 lg:col-span-7">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-navy">
            Send a Direct Enquiry
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
