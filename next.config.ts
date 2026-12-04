import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tudublinb00176858.b-cdn.net",
      },
    ],
  },
};

export default nextConfig;
