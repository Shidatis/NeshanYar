import { SEO_DEFAULTS } from "st/constants/seo.contants";

export function getCanonical(path: string): string {
  const normalized = `/${path.replace(/^\/+/, "")}`;

  return new URL(normalized, SEO_DEFAULTS.BASE_URL).href;
}
