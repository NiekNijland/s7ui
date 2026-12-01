import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: false,
  // The docs site is fully static: `next build` writes plain HTML and the
  // registry JSON (public/r) to out/, which Cloudflare Pages serves.
  output: "export",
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
