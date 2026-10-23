import type { Metadata } from "next";

/*
 * Social-preview defaults. Next.js replaces, not merges, a parent's openGraph
 * and twitter objects, so every page that sets its own spreads these in.
 */

export const SITE_NAME = "YogaWithDevotion";

export const baseOpenGraph = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_IN",
} satisfies Metadata["openGraph"];

export const baseTwitter = { card: "summary_large_image" } satisfies Metadata["twitter"];
