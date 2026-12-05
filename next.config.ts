import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

/** On only for `npm run analyze` or ANALYZE=true (webpack builds only). */
const withBundleAnalyzer = bundleAnalyzer({
  enabled:
    process.env.ANALYZE === "true" ||
    process.env.npm_lifecycle_event === "analyze",
});

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.100.25"],
  output: "standalone",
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
    ],
  },
};

export default withBundleAnalyzer(nextConfig);
