import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

/** On only for `npm run analyze` or ANALYZE=true (webpack builds only). */
const withBundleAnalyzer = bundleAnalyzer({
  enabled:
    process.env.ANALYZE === "true" ||
    process.env.npm_lifecycle_event === "analyze",
});

const nextConfig: NextConfig = {
  // Emulator uses 10.0.2.2 → host; LAN IP for physical devices / Next "Network" URL.
  allowedDevOrigins: ["10.0.2.2", "192.168.100.35", "192.168.100.25", "localhost"],
  output: "standalone",
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?:www\\.)?namta\\.ir" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  experimental: {
    optimizePackageImports: [
      "react-aria-components",
      "react-aria",
      "react-stately",
    ],
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.shidatis.ir",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "radin-test.s3.ir-tbz-sh1.arvanstorage.ir",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "static.cdn.asset.aparat.com",
        pathname: "**",
      },
    ],
  },
};

export default withBundleAnalyzer(nextConfig);
