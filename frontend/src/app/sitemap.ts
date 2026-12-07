import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getKreatorList } from "@/lib/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/jasa`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${siteUrl}/dampak`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${siteUrl}/privasi`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/ketentuan`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const kreators = await getKreatorList().catch(() => []);
  const kreatorRoutes: MetadataRoute.Sitemap = kreators
    .filter((k) => k.statusVerifikasi === "TERVERIFIKASI")
    .map((k) => ({
      url: `${siteUrl}/jasa/${k.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...staticRoutes, ...kreatorRoutes];
}
