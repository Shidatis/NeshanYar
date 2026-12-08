import type { MetadataRoute } from "next";

const ICON_192 = "/images/favicon_io/android-chrome-192x192.png";
const ICON_512 = "/images/favicon_io/android-chrome-512x512.png";
const MASKABLE_192 = "/images/favicon_io/web-app-manifest-192x192.png";
const MASKABLE_512 = "/images/favicon_io/web-app-manifest-512x512.png";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "تابلویار",
    short_name: "تابلویار",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    launch_handler: { client_mode: "navigate-existing" },
    theme_color: "#000000",
    background_color: "#000000",
    shortcuts: [
      {
        name: "فرصت فروش جدید",
        url: "/dashboard/opportunity?new=1",
        icons: [{ src: ICON_192, sizes: "192x192", type: "image/png" }],
      },
      {
        name: "مشتری جدید",
        url: "/dashboard/customers?new=1",
        icons: [{ src: ICON_192, sizes: "192x192", type: "image/png" }],
      },
      {
        // No dedicated follow-ups page; the dashboard home holds today's work.
        name: "پیگیری‌های امروز",
        url: "/dashboard",
        icons: [{ src: ICON_192, sizes: "192x192", type: "image/png" }],
      },
    ],
    icons: [
      {
        src: ICON_192,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: ICON_512,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: MASKABLE_192,
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: MASKABLE_512,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
