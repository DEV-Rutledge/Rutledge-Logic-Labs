import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tool Finder reads content/ from disk at request time; ship it with the server functions.
  outputFileTracingIncludes: { "/**/*": ["./content/**/*"] },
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
