import type { MetadataRoute } from "next";
import { INITIAL_DESTINATIONS } from "@/lib/data/destinations";
import { INITIAL_PACKAGES } from "@/lib/data/packages";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes = [
    "",
    "/destinations",
    "/packages",
    "/flights",
    "/hotels",
    "/custom-planner",
    "/track-enquiry",
    "/about",
    "/contact",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const destinationRoutes = INITIAL_DESTINATIONS.map((dest) => ({
    url: `${baseUrl}/destinations/${dest.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const packageRoutes = INITIAL_PACKAGES.map((pkg) => ({
    url: `${baseUrl}/packages/${pkg.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const legalRoutes = LEGAL_DOCUMENTS.map((doc) => ({
    url: `${baseUrl}/legal/${doc.slug}`,
    lastModified: now,
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [...staticRoutes, ...destinationRoutes, ...packageRoutes, ...legalRoutes];
}
