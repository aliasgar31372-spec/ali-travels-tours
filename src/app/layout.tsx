import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ali Travels & Tours | Your Journey, Our Passion",
    template: "%s | Ali Travels & Tours",
  },
  description:
    "Bespoke luxury travel planning and enquiry-based holiday curation. Proposed primary office in Calgary, Alberta, Canada. New business — registration pending.",
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: "Ali Travels & Tours",
    title: "Ali Travels & Tours — Explore the World. Experience More.",
    description:
      "Editorial luxury travel planning and enquiry-based itineraries. Registration pending; planned Ontario expansion subject to applicable TICO approval.",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: process.env.APP_ENV === "production",
    follow: process.env.APP_ENV === "production",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="flex min-h-screen flex-col bg-ivory text-navy">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
