import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      // {
      //   protocol: "https",
      //   hostname: "https://runflare.com/mirrors/npm-mirror",
      //   pathname: "**",
      // },
    ],
  },
};

export default nextConfig;
