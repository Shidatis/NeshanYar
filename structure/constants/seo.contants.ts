export const SEO_DEFAULTS = {
    SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME ?? "shidatis",
    BASE_URL: process.env.NEXT_PUBLIC_BASE_URL ?? "https://example.com",
    DEFAULT_TITLE: "عنوان پیش‌فرض سایت",
    DEFAULT_DESCRIPTION:
      "توضیحات پیش‌فرض سایت برای زمانی که صفحه توضیحات اختصاصی نداره.",
    DEFAULT_OG_IMAGE: "/og-default.jpg",
    LOCALE: "fa_IR",
    TWITTER_CARD: "summary_large_image" as const,
};