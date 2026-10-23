import type { NextConfig } from "next";
// Validates every environment variable when dev or build starts.
import { env } from "./lib/env";

const nextConfig: NextConfig = {
  images: {
    // Only uploaded media may be optimised as a remote image; every other host is refused.
    remotePatterns: env.R2_PUBLIC_URL ? [new URL(`${env.R2_PUBLIC_URL.replace(/\/$/, "")}/**`)] : [],
    // The local storage server lives on localhost. Never true in production,
    // where R2_ENDPOINT is unset (SSRF risk on a private network).
    dangerouslyAllowLocalIP: Boolean(env.R2_ENDPOINT),
  },
  cacheComponents: true,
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
