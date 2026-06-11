import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    localPatterns: [
      { pathname: "/**" },
      { pathname: "/uploads/**" },
    ],
  },

  // Suppress Turbopack NFT warning caused by file-store.ts fs operations.
  // The file-store is only used server-side in API routes; we tell the bundler
  // to ignore dynamic path resolution so it doesn't trace the whole project.
  serverExternalPackages: ["fs", "path"],
};

export default nextConfig;
