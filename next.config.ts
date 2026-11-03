import type { NextConfig } from "next";
// Validates every environment variable when dev or build starts.
import { env } from "./lib/env";

// Sent with every response (CLAUDE.md §3, Security). A full Content-Security-Policy
// waits until payments land, when the third-party script list is final.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // No other site may frame these pages (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // Pages another site opens can't reach back into ours; popups we open (payment, UPI) still work.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lists page by path (lib/list-pages.ts); old ?page= links and /page/1 land on the right page.
  async redirects() {
    return ["/courses", "/pdf-programs", "/blog"].flatMap((listPath) => [
      {
        source: listPath,
        has: [{ type: "query" as const, key: "page", value: "(?<pageNumber>[2-9]|[1-9]\\d+)" }],
        destination: `${listPath}/page/:pageNumber`,
        permanent: true,
      },
      { source: `${listPath}/page/1`, destination: listPath, permanent: true },
    ]);
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    // AVIF first: roughly a fifth smaller than WebP for the same photo — less mobile data.
    formats: ["image/avif", "image/webp"],
    // Only uploaded media and YouTube thumbnails may be optimised as remote images; every other host is refused.
    remotePatterns: [
      new URL("https://i.ytimg.com/vi/**"),
      ...(env.R2_PUBLIC_URL ? [new URL(`${env.R2_PUBLIC_URL.replace(/\/$/, "")}/**`)] : []),
    ],
    // The local storage server lives on localhost. Never true in production,
    // where R2_ENDPOINT is unset (SSRF risk on a private network).
    dangerouslyAllowLocalIP: Boolean(env.R2_ENDPOINT),
  },
  // The share image reads its font files from disk; ship them with that route.
  outputFileTracingIncludes: { "/share-image.png": ["./assets/fonts/**"] },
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
