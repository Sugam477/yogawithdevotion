import { createHash } from "node:crypto";
import { env } from "@/lib/env";

/*
 * Bunny Stream playback. Paid lessons are played through Bunny's embed player
 * with token authentication on, so a copied link stops working within minutes
 * (CLAUDE.md §5). Generate a URL only after canWatchLesson has allowed it.
 */

const BUNNY_EMBED_BASE_URL = "https://iframe.mediadelivery.net/embed";
// Long enough to start playing on a slow connection; short enough that a shared link dies quickly.
const EMBED_URL_LIFETIME_SECONDS = 10 * 60;

export const isVideoPlaybackEnabled = Boolean(env.BUNNY_LIBRARY_ID && env.BUNNY_TOKEN_KEY);

/**
 * A signed, expiring embed URL for one video, or null when Bunny isn't set up yet.
 * Bunny's token is the SHA-256 of: token key + video ID + expiry (Unix seconds).
 */
export function createSignedVideoEmbedUrl(videoId: string): string | null {
  if (!env.BUNNY_LIBRARY_ID || !env.BUNNY_TOKEN_KEY) return null;

  const expiresAt = Math.floor(Date.now() / 1000) + EMBED_URL_LIFETIME_SECONDS;
  const token = createHash("sha256").update(`${env.BUNNY_TOKEN_KEY}${videoId}${expiresAt}`).digest("hex");

  const embedUrl = new URL(`${BUNNY_EMBED_BASE_URL}/${env.BUNNY_LIBRARY_ID}/${encodeURIComponent(videoId)}`);
  embedUrl.searchParams.set("token", token);
  embedUrl.searchParams.set("expires", String(expiresAt));
  embedUrl.searchParams.set("preload", "false");
  return embedUrl.toString();
}
