import type { MetadataRoute } from "next";
import { STATIONS } from "@/lib/data/mrt6";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://metrodhaka.app";
  const staticPages = ["", "/method", "/privacy", "/terms"].map((p) => ({
    url: `${siteUrl}${p}`,
    lastModified: new Date("2026-12-11"),
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.6,
  }));
  const stationPages = STATIONS.map((s) => ({
    url: `${siteUrl}/station/${s.id}`,
    lastModified: new Date("2026-12-11"),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...staticPages, ...stationPages];
}
