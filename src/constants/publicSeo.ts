import type { Metadata } from "next";
import { SEO_DEFAULTS } from "st/constants/seo.contants";

const SITE_NAME = "تابلویار";

type PublicSeoInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
};

/** Shared metadata for the public marketing pages. */
export function publicMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PublicSeoInput): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: SEO_DEFAULTS.LOCALE,
      siteName: SITE_NAME,
      title,
      description,
      url: `${SEO_DEFAULTS.BASE_URL}${path}`,
    },
    twitter: {
      card: SEO_DEFAULTS.TWITTER_CARD,
      title,
      description,
    },
  };
}
