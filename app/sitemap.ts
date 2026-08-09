import type { MetadataRoute } from "next";
import { productRoutes, siteConfig, trustRoutes } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...productRoutes, ...trustRoutes].map((route) => ({
    url: new URL(route.href, `${siteConfig.url}/`).toString(),
    lastModified: new Date(),
    changeFrequency: route.href === "/" ? "weekly" : "monthly",
    priority: route.href === "/" ? 1 : 0.4,
  }));
}
