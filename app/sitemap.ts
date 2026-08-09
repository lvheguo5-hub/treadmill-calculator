import type { MetadataRoute } from "next";
import { productRoutes, siteConfig, trustRoutes } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...productRoutes, ...trustRoutes].map((route) => ({
    url:
      route.href === "/"
        ? siteConfig.url
        : new URL(route.href, `${siteConfig.url}/`).toString(),
    changeFrequency: route.href === "/" ? "weekly" : "monthly",
    priority: route.href === "/" ? 1 : 0.4,
  }));
}
