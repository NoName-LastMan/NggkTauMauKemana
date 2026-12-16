import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEtalaseList } from "@/lib/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/etalase`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/untuk-umkm`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/kreator-lokal`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${siteUrl}/dampak`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/dampak/laporan`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/privasi`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/ketentuan`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const umkms = await getEtalaseList().catch(() => []);
  const etalaseRoutes: MetadataRoute.Sitemap = umkms
    .filter((u) => u.statusVerifikasi === "TERVERIFIKASI" && Boolean(u.slug))
    .map((u) => ({
      url: `${siteUrl}/etalase/${u.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...etalaseRoutes];
}

