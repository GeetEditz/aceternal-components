import type { NextConfig } from "next";

/*
 * A static site: `pnpm build` runs `shadcn build` (registry JSON into public/r/) and then writes plain
 * files to out/, which Vercel serves at components.aceternal.in.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
