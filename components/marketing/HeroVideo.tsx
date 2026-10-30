"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Tailwind's `md` breakpoint: below it, the lighter phone video plays when there is one. */
const DESKTOP_QUERY = "(min-width: 48rem)";

type HeroVideoProps = {
  source: string;
  /** A smaller cut for phones. Empty means phones play `source`. */
  mobileSource: string;
  /** Position and zoom: the part the admin chose to keep in view on narrow screens. */
  framingStyle: CSSProperties;
};

/**
 * The hero's background video, on every screen size — phones get the lighter
 * cut when the admin uploaded one. It starts downloading only after the page
 * has loaded, so the poster and headline paint first and the video's
 * megabytes never compete with them on mobile data.
 * Reduced-motion visitors keep the still poster and download nothing.
 */
export function HeroVideo({ source, mobileSource, framingStyle }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Syncing with the browser's media element, an external system — not data fetching.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    function startVideo() {
      if (!video) return;
      const isPhone = !window.matchMedia(DESKTOP_QUERY).matches;
      video.src = isPhone && mobileSource ? mobileSource : source;
      // Autoplay can still be refused (e.g. battery saver); the poster stays, which is fine.
      video.play().catch(() => {});
    }

    if (document.readyState === "complete") {
      startVideo();
      return;
    }
    window.addEventListener("load", startVideo, { once: true });
    return () => window.removeEventListener("load", startVideo);
  }, [source, mobileSource]);

  return (
    // Muted + playsInline is what lets mobile browsers autoplay. No `poster`
    // attribute — the optimised image underneath shows until the video plays.
    <video
      ref={videoRef}
      className="absolute inset-0 size-full object-cover motion-reduce:hidden"
      style={framingStyle}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  );
}
