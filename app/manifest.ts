import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "تابلویار",
    short_name: "تابلویار",
    lang: "fa",
    dir: "rtl",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    launch_handler: { client_mode: "navigate-existing" },
    theme_color: "#FFFFFF",
    background_color: "#FFFFFF",
    // PLACEHOLDER icons (public/icons/icon.svg): replace with the real logo.
    shortcuts: [
      {
        name: "فرصت فروش جدید",
        url: "/dashboard/opportunity?new=1",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        ],
      },
      {
        name: "مشتری جدید",
        url: "/dashboard/customers?new=1",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        ],
      },
      {
        // No dedicated follow-ups page; the dashboard home holds today's work.
        name: "پیگیری‌های امروز",
        url: "/dashboard",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        ],
      },
    ],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
