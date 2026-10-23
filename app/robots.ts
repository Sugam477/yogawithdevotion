import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

/** Keeps signed-in areas, auth screens and internal pages out of search results. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/my-practice",
        "/sign-in",
        "/create-account",
        "/forgot-password",
        "/reset-password",
        "/design-system",
        "/api/",
      ],
    },
    sitemap: new URL("/sitemap.xml", env.NEXT_PUBLIC_SITE_URL).toString(),
  };
}
