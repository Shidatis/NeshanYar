import type { Metadata } from "next";
import { SEO_DEFAULTS } from "st/constants/seo.contants";
import { getCanonical } from "st/lib/seo/seo";

type PublicSeoInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
};

export function publicMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PublicSeoInput): Metadata {
  const canonical = getCanonical(path);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,

    alternates: { canonical },

    openGraph: {
      type: "website",
      locale: SEO_DEFAULTS.LOCALE,
      siteName: SEO_DEFAULTS.SITE_NAME,
      title,
      description,
      url: canonical,
    },

    twitter: {
      card: SEO_DEFAULTS.TWITTER_CARD,
      title,
      description,
    },
  };
}
