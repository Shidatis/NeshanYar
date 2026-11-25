const BASE_URL = new URL(
  process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://tabloyar.com",
).origin;

export const SEO_DEFAULTS = {
  SITE_NAME: "تابلویار",

  BASE_URL,

  DEFAULT_TITLE: "تابلویار",

  DEFAULT_DESCRIPTION:
    "تابلویار، نرم‌افزار تخصصی مدیریت کارگاه‌های تابلوسازی؛ طراحی تابلو، محاسبه قیمت، مدیریت مشتریان، فروش، حسابداری و انبارداری.",

  DEFAULT_OG_IMAGE: "/og-default.jpg",

  LOCALE: "fa_IR",

  TWITTER_CARD: "summary_large_image" as const,
};
