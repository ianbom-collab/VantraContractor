import type { NextConfig } from "next";

const legacySlugs = ["rumah-teduh", "kayu-loft", "villa-saka", "atrium-niaga", "selasar-ampat", "tangga-bening", "ruang-cahaya", "dapur-terbuka", "balai-senja"];
const projectSlugs = ["sela-residence", "nocturne-house", "the-avara-villa", "forme-workspace", "terra-courtyard", "maison-kova", "the-luma-house", "atelier-sora", "pavilion-nusa"];

const nextConfig: NextConfig = {
  images: { unoptimized: true, formats: ["image/avif", "image/webp"], qualities: [80, 85] },
  poweredByHeader: false,
  async redirects() {
    return legacySlugs.map((slug, index) => ({ source: "/works/" + slug, destination: "/works/" + projectSlugs[index], permanent: true }));
  },
};

export default nextConfig;
