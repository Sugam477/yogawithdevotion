import type { Metadata } from "next";

/*
 * Social-preview defaults. Next.js replaces, not merges, a parent's openGraph
 * and twitter objects, so every page that sets its own spreads these in.
 */

export const SITE_NAME = "YogaWithDevotion";

/** Rendered by app/share-image.png/route.tsx; used by every page without a photo of its own. */
export const DEFAULT_SHARE_IMAGE = {
  url: "/share-image.png",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — yoga, Pilates, breathwork and sound healing`,
};

export const baseOpenGraph = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_IN",
  images: [DEFAULT_SHARE_IMAGE],
} satisfies Metadata["openGraph"];

export const baseTwitter = {
  card: "summary_large_image",
  images: [DEFAULT_SHARE_IMAGE],
} satisfies Metadata["twitter"];
