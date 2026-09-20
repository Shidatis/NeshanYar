export const siteConfig = {
    name: "فولادبام ایران",
    url:
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
      "https://fooladbamiran.com",
    logo: "/FooladLogo.svg",
    ogImage: "/og-image.png",
    favicon: "/favicon.ico",
    contact: {
      telephone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+98-11-42274477",
      email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@fooladbamiran.com",
    },
    socials: {
      instagram: "https://www.instagram.com/fooladbamiran",
      telegram: "https://t.me/Fooladbamiran",
      rubika:"https://rubika.ir/page/Fooladiran1",
      eitaa:"https://eitaa.com/fooladbamiran1"
    },
  
    address: {
      street:
        "کمربندی غربی (کمربندی فیروزکوه)، ۳۰۰ متر بعد از زیرگذر اسکندرکلا",
      city: "قائم‌شهر",
      region: "مازندران",
      latitude: 36.4452515,
      longitude: 52.8337574,
    },
  };