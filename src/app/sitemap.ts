import type { MetadataRoute } from "next";
import { ANIMALS } from "@/data/animals";
import { CARE_RESOURCES } from "@/data/resources";

const BASE_URL = "https://pawnir.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/vets", changeFrequency: "weekly", priority: 0.95 },
    { path: "/adopt", changeFrequency: "daily", priority: 0.95 },
    { path: "/adoption-form", changeFrequency: "monthly", priority: 0.6 },
    { path: "/lost-found", changeFrequency: "daily", priority: 0.9 },
    { path: "/report", changeFrequency: "daily", priority: 0.9 },
    { path: "/dogs", changeFrequency: "daily", priority: 0.9 },
    { path: "/dogs/adopt", changeFrequency: "daily", priority: 0.85 },
    { path: "/dogs/report", changeFrequency: "daily", priority: 0.8 },
    { path: "/cats", changeFrequency: "daily", priority: 0.9 },
    { path: "/cats/adopt", changeFrequency: "daily", priority: 0.85 },
    { path: "/cats/report", changeFrequency: "daily", priority: 0.8 },
    { path: "/guides", changeFrequency: "weekly", priority: 0.85 },
    { path: "/about", changeFrequency: "monthly", priority: 0.6 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  ];

  const guideRoutes: MetadataRoute.Sitemap = CARE_RESOURCES.map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const adoptRoutes: MetadataRoute.Sitemap = ANIMALS.map((pet) => ({
    url: `${BASE_URL}/adopt/${pet.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${BASE_URL}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...adoptRoutes,
    ...guideRoutes,
  ];
}
