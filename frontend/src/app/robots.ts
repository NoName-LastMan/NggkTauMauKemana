import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/etalase", "/dampak", "/privasi", "/ketentuan"],
      disallow: [
        "/umkm",
        "/kreator",
        "/admin",
        "/menunggu-verifikasi",
        "/akses-ditolak",
        "/api/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

