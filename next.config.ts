import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: false,
  // The docs site is fully static: every component page is prerendered.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
