import type { MetadataRoute } from "next";
import { listProjects } from "@/lib/db";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://spauloconstrutora.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  try {
    const projects = await listProjects();
    const projectEntries: MetadataRoute.Sitemap = projects.map((p) => ({
      url: `${BASE_URL}/projetos/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));
    return [...baseEntries, ...projectEntries];
  } catch {
    return baseEntries;
  }
}
