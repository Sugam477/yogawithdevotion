import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

/** Public, indexable pages only. Add each new public route here as it is built. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL("/", env.NEXT_PUBLIC_SITE_URL).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
