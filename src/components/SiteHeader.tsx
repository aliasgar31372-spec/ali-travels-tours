"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/custom-planner", label: "Custom Planner" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-ivory/95 backdrop-blur-md">
      {/* Transparent Pre-Registration Disclosure Strip */}
      <div className="bg-navy text-white">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-2 py-1.5 text-[11px] tracking-wide">
          <p className="flex items-center gap-1.5 text-ivory/90">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>
              <strong>Registration Pending</strong> — Enquiry-based travel planning only (Proposed office: Calgary, AB). Ontario expansion pending TICO approval.
            </span>
          </p>
          <Link
            href="/track-enquiry"
            className="font-medium text-gold-light underline-offset-4 hover:underline"
          >
            Track Enquiry
          </Link>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container-editorial flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="Ali Travels & Tours Home" className="shrink-0">
          <BrandLogo variant="dark" showTagline />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-navy/5 text-navy"
                    : "text-navy/75 hover:bg-navy/5 hover:text-navy"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/admin"
            className="text-xs font-medium text-navy/60 transition-colors hover:text-navy"
          >
            Admin
          </Link>
          <Link href="/custom-planner" className="btn-primary px-5 py-2.5 text-xs">
            Plan Your Journey
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/15 text-navy lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-navy/10 bg-ivory lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="container-editorial flex flex-col gap-1 py-4"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-medium",
                  pathname === link.href
                    ? "bg-navy text-white"
                    : "text-navy hover:bg-navy/5"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3 border-t border-navy/10 pt-3">
              <Link
                href="/track-enquiry"
                onClick={() => setMobileOpen(false)}
                className="btn-outline flex-1 py-2.5 text-xs"
              >
                Track Enquiry
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="btn-primary flex-1 py-2.5 text-xs"
              >
                Admin Portal
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
