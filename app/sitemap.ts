import type { MetadataRoute } from "next";
import { blogArticleHref } from "@/modules/public/blog/blogLinks";
import { BlogService } from "@/SSRFetchs/blog.service";
import { SEO_DEFAULTS } from "st/constants/seo.contants";
import { AllTab } from "st/constants/tabular";

export const revalidate = 3600;

const publicPaths = [
  AllTab.home.link,
  AllTab.features.link,
  AllTab.buySubscription.link,
  AllTab.about.link,
  AllTab.contact.link,
  AllTab.faq.link,
  AllTab.blog.link,
  AllTab.privacy.link,
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articlePaths = new Set<string>();
  let total = Infinity;
  let fetched = 0;

  for (let page = 1; fetched < total; page++) {
    const response = await BlogService.GetAll({ page, limit: 100 });
    if (!response?.data.items.length) break;

    const { items } = response.data;
    const previousSize = articlePaths.size;
    for (const { slug } of items) {
      if (slug) articlePaths.add(blogArticleHref(slug));
    }
    if (articlePaths.size === previousSize) break;

    total = Math.min(total, response.data.total);
    fetched += items.length;
  }

  return [...publicPaths, ...articlePaths].map((path) => ({
    url: new URL(path, SEO_DEFAULTS.BASE_URL).href,
  }));
}
