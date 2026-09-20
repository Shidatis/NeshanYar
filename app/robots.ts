import type { MetadataRoute } from "next";
import { SEO_DEFAULTS } from "../structure/constants/seo.contants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api"],
    },
    sitemap: `${SEO_DEFAULTS.BASE_URL}/sitemap.xml`,
  };
}