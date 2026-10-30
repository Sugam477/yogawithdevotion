// YouTube video IDs are always 11 characters from this set.
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);

/**
 * The video ID from any common YouTube link — watch?v=, youtu.be/, /shorts/,
 * /embed/ or /live/ — or null if the link isn't a YouTube video.
 */
export function getYoutubeVideoId(videoUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(videoUrl);
  } catch {
    return null;
  }

  let videoId: string | null = null;
  if (url.hostname === "youtu.be") {
    videoId = url.pathname.slice(1);
  } else if (YOUTUBE_HOSTS.has(url.hostname)) {
    const [firstSegment, secondSegment] = url.pathname.split("/").filter(Boolean);
    videoId =
      firstSegment === "watch"
        ? url.searchParams.get("v")
        : ["shorts", "embed", "live"].includes(firstSegment)
          ? (secondSegment ?? null)
          : null;
  }
  return videoId && VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
}

/** A YouTube Short: a vertical video, framed taller than a normal one. */
export function isYoutubeShortsUrl(videoUrl: string): boolean {
  try {
    return new URL(videoUrl).pathname.startsWith("/shorts/");
  } catch {
    return false;
  }
}

/** The link the card opens: the plain watch page, whatever form the admin pasted. */
export function getYoutubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

/** hqdefault exists for every video (maxresdefault does not), at 480×360. */
export function getYoutubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * The player shown in the pop-up. youtube-nocookie sets no tracking cookies
 * until the visitor plays; autoplay starts it, as they already pressed play.
 */
export function getYoutubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
}
