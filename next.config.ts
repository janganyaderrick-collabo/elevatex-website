import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// The Logo component prefers vector artwork when the designer's SVG files are in public/brand/.
// Checked at build time, so adding the files and pushing is enough (Vercel rebuilds on push).
const hasSvg = (file: string) => existsSync(`${process.cwd()}/public/brand/${file}`);

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  env: {
    NEXT_PUBLIC_LOGO_SVG: hasSvg("elevatex-logo.svg") ? "1" : "",
    NEXT_PUBLIC_MARK_SVG: hasSvg("elevatex-mark.svg") ? "1" : "",
  },
  images: {
    // AVIF first: the hero poster (soft glow with transparency) is about half the size of WebP.
    formats: ["image/avif", "image/webp"],
  },
  partialPrefetching: true,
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
