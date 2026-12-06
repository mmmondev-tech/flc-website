import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Admin image uploads are limited to 4 MB (Vercel's request limit is
      // 4.5 MB); leave room for form overhead.
      bodySizeLimit: "4.5mb",
    },
  },
  // The admin lists and checks photos in public/images at runtime. Vercel
  // does not ship /public to server functions, so include it for /admin.
  outputFileTracingIncludes: {
    "/admin/**/*": ["./public/images/**/*"],
  },
  images: {
    // Photos uploaded through the admin are stored in Vercel Blob.
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/uploads/**" },
    ],
  },
};

export default nextConfig;
