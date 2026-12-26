import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const isProd = process.env.APP_ENV === "production";

  return {
    rules: isProd
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/api/", "/preview-access"],
        }
      : {
          userAgent: "*",
          disallow: "/", // Keep pre-approval dev/staging deployments unindexed
        },
    sitemap: isProd ? `${baseUrl}/sitemap.xml` : undefined,
  };
}
