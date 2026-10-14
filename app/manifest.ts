import type { MetadataRoute } from "next";

/** Brand colours: primary-500 (globals.css) and surface-defaultWhite (light theme). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "نشان‌یار",
    short_name: "نشان‌یار",
    lang: "fa",
    dir: "rtl",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    theme_color: "#0C9E9E",
    background_color: "#FFFFFF",
    // PLACEHOLDER icons (public/icons/icon.svg): replace with the real logo.
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
