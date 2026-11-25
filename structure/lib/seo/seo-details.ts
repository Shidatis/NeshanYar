export const siteConfig = {
  name: "تابلویار",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://tabloyar.com",
  logo: "/tabloyarLogo.svg",
  ogImage: "/og-image.png",
  favicon: "/favicon.ico",
  contact: {
    telephone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+98-11-42274477",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@tabloyar.com",
  },
  socials: {
    instagram: "https://www.instagram.com/shidatis",
    telegram: "https://t.me/shidatis",
    rubika: "https://rubika.ir/page/shidatis1",
    eitaa: "https://eitaa.com/shidatis1",
  },

  address: {
    street: "قائمشهر،میدان جانبازان،جنب بانک سپه، تابلوسازی رادین،طبقه دوم",
    city: "قائم‌شهر",
    region: "مازندران",
    latitude: 36.4870055,
    longitude: 52.9049749,
  },
};
