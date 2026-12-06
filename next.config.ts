import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Admin image uploads are limited to 5 MB; leave room for form overhead.
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
