import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static launch page: `next build` writes a deployable site to /out.
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
