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

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Stops other sites from showing this one in a hidden frame.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Stops browsers from running an uploaded file as a script or page.
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
