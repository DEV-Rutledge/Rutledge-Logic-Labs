import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product screenshots live in each product repo.
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com", pathname: "/DEV-Rutledge/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
