import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/dashboard", "/profile", "/login", "/offline"],
      },
    ],
    sitemap: "https://pawnir.com/sitemap.xml",
    host: "https://pawnir.com",
  };
}
