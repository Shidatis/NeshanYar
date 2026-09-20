import type { MetadataRoute } from "next";
import { SEO_DEFAULTS } from "../structure/constants/seo.contants";

export const revalidate = 3600; // هر ۱ ساعت بازتولید بشه

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/login"].map((path) => ({
    url: `${SEO_DEFAULTS.BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
}