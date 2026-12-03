import type { NextConfig } from "next";

// Static export so the whole app is plain files that GitHub Pages can host.
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/arena",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
