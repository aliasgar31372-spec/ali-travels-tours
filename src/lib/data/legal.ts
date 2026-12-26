export interface LegalDocument {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  requiresProfessionalReview: true;
  lastUpdatedLabel: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    shortTitle: "Privacy Policy",
    summary:
      "Draft outline describing how personal information submitted via enquiries is handled under applicable Canadian federal and provincial privacy laws (including Alberta PIPA and PIPEDA, and Ontario rules where applicable).",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Business Identity & Status",
        paragraphs: [
          "Ali Travels & Tours is a new business with registration pending. Proposed primary operating location is Calgary, Alberta, Canada. Planned Ontario operations remain subject to applicable registration and TICO approval.",
          "Official legal entity name, privacy officer contact details, office address, and phone number will be inserted once registration is finalized and verified.",
        ],
      },
      {
        heading: "2. Information We Collect",
        paragraphs: [
          "During the initial enquiry stage, we collect only contact and trip-preference details needed to review your travel enquiry (such as name, email, optional phone number, province, dates, destinations, passenger counts, and budget range).",
          "We do NOT collect passport numbers, Social Insurance Numbers, or payment card details (card numbers/CVV) on initial enquiry forms.",
        ],
      },
      {
        heading: "3. Purpose, Consent & Retention",
        paragraphs: [
          "Personal data is used solely to respond to your enquiry, prepare requested quotations, comply with legal obligations, and — only where express CASL-compliant consent is provided — send occasional travel updates.",
          "Records are retained only as long as reasonably necessary for business, legal, or accounting requirements, with configurable retention schedules reviewed by legal counsel.",
        ],
      },
      {
        heading: "4. Your Rights & Withdrawal of Consent",
        paragraphs: [
          "Individuals may request access to, correction of, or deletion of their personal information (subject to statutory retention duties), and may unsubscribe from marketing emails at any time using the unsubscribe link.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    shortTitle: "Terms & Conditions",
    summary:
      "Draft website and enquiry-stage terms governing use of the Ali Travels & Tours platform. Requires review by qualified Canadian legal counsel before commercial launch.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Enquiry-Only Platform Phase",
        paragraphs: [
          "Until applicable registrations, supplier agreements, and compliance approvals are completed, this platform operates strictly in Phase 1 (Enquiry Only). Submitting an enquiry does not form a binding travel contract, reserve inventory, or confirm pricing.",
        ],
      },
      {
        heading: "2. Sample Portfolio Content",
        paragraphs: [
          "Packages labeled 'Sample Portfolio' illustrate itinerary structure and design capability only. They do not represent live inventory, guaranteed availability, or confirmed commercial offers.",
        ],
      },
      {
        heading: "3. Dual-Jurisdiction Scope",
        paragraphs: [
          "Ali Travels & Tours is not currently TICO registered, licensed, certified, insured, or accredited. Commercial Ontario travel-selling functionality remains disabled until applicable registration and approval are verified.",
        ],
      },
    ],
  },
  {
    slug: "cancellation-policy",
    title: "Cancellation Policy",
    shortTitle: "Cancellation Policy",
    summary:
      "Draft framework explaining how cancellations will be governed by supplier rules and written quotation terms once commercial bookings launch.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Enquiry Stage",
        paragraphs: [
          "Because initial enquiries do not create confirmed reservations or collect payment, enquiries may be withdrawn at any time without penalty.",
        ],
      },
      {
        heading: "2. Future Confirmed Bookings",
        paragraphs: [
          "Once commercial booking functionality is legally activated, every booking will clearly disclose applicable airline, hotel, tour-operator, and agency cancellation terms before confirmation and payment.",
        ],
      },
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    shortTitle: "Refund Policy",
    summary:
      "Draft refund policy framework addressing future hosted payment processing and supplier-determined refund eligibility.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. No Online Payments Collected During Phase 1",
        paragraphs: [
          "Online customer payment collection is disabled pending regulatory registration, supplier agreements, and legal review.",
        ],
      },
      {
        heading: "2. Future Refund Processing",
        paragraphs: [
          "When commercial payments are enabled, approved refunds will be tracked via auditable payment provider references (such as Stripe) and returned strictly to the original payment method in line with supplier rules and applicable provincial consumer protection legislation.",
        ],
      },
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    shortTitle: "Cookie Policy",
    summary:
      "Draft explanation of strictly necessary cookies (authentication, CSRF/session, private preview access) and optional preferences.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Essential Cookies",
        paragraphs: [
          "We use strictly necessary, HttpOnly cookies solely for session integrity, administrator authentication (including MFA flows), and optional password-protected preview access during development.",
        ],
      },
      {
        heading: "2. Analytics & Marketing",
        paragraphs: [
          "No third-party advertising trackers are enabled by default. Any future analytics or preference cookies will require explicit consent controls where legally required.",
        ],
      },
    ],
  },
  {
    slug: "booking-disclaimer",
    title: "Booking Disclaimer",
    shortTitle: "Booking Disclaimer",
    summary:
      "Important disclosure distinguishing travel enquiries, sample portfolio data, and verified supplier-confirmed bookings.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Enquiries Are Not Bookings",
        paragraphs: [
          "An enquiry confirmation email acknowledges receipt of your request only. It is NOT a flight ticket, hotel voucher, or supplier booking confirmation.",
        ],
      },
      {
        heading: "2. Pricing & Availability",
        paragraphs: [
          "Travel fares, taxes, availability, visa rules, and supplier conditions change continuously. Only written quotations marked with verified pricing and formal supplier confirmation references establish valid booking details.",
        ],
      },
      {
        heading: "3. Registration Status",
        paragraphs: [
          "Ali Travels & Tours is pending registration and makes no claim of TICO registration, licensing, certification, insurance, or accreditation.",
        ],
      },
    ],
  },
  {
    slug: "customer-data-handling-policy",
    title: "Customer Data Handling Policy",
    shortTitle: "Data Handling Policy",
    summary:
      "Internal & customer-facing data minimization, access control, encryption, and retention standards draft.",
    requiresProfessionalReview: true,
    lastUpdatedLabel: "Draft — Pending Legal Review",
    sections: [
      {
        heading: "1. Data Minimization & Security Controls",
        paragraphs: [
          "Initial enquiries explicitly block passport numbers, SIN, credit card numbers, and CVV inputs. Access to customer records is restricted by Supabase Row Level Security (RLS), role-based access control, and administrator MFA where supported.",
        ],
      },
      {
        heading: "2. Auditability & Retention",
        paragraphs: [
          "Administrative changes to compliance profiles and booking status transitions are captured in an append-only audit log. Data retention and breach notification procedures must be reviewed and finalized by legal counsel prior to live commercial operation.",
        ],
      },
    ],
  },
];

export function getLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);
}
