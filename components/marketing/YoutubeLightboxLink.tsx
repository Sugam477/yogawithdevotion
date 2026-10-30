"use client";

import { LoaderCircle, X } from "lucide-react";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { joinClassNames } from "@/lib/class-names";
import { getYoutubeEmbedUrl, getYoutubeWatchUrl } from "@/lib/youtube";

type YoutubeLightboxLinkProps = {
  videoId: string;
  title: string;
  className?: string;
  /** A Short: the player is tall instead of wide. */
  isVertical?: boolean;
  children: ReactNode;
};

/**
 * A link to the video on YouTube that, with JavaScript, plays it in a pop-up
 * over the page instead — so visitors stay near booking and courses. The player
 * loads only once opened. Ctrl/⌘-click and middle-click still open YouTube.
 */
export function YoutubeLightboxLink({ videoId, title, className, isVertical = false, children }: YoutubeLightboxLinkProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <>
      <a href={getYoutubeWatchUrl(videoId)} onClick={handleLinkClick} className={className}>
        {children}
      </a>
      <dialog
        ref={dialogRef}
        aria-label={title}
        // Removing the iframe on close stops the video.
        onClose={() => setIsOpen(false)}
        // A click on the dimmed backdrop lands on the dialog itself: close.
        onClick={(event) => event.target === event.currentTarget && closeDialog()}
        className={joinClassNames(
          "m-auto w-[calc(100%-2rem)] bg-transparent p-0 backdrop:bg-cinema/90",
          // A tall Short is sized by the screen's height so it never needs scrolling.
          isVertical ? "max-w-[min(24rem,calc((100svh-8rem)*9/16))]" : "max-w-5xl",
        )}
      >
        <div className="flex justify-end pb-3">
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close video"
            className="grid size-11 place-items-center rounded-full border border-cinema-line bg-cinema-2 text-on-cinema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        <div
          className={joinClassNames(
            "relative overflow-hidden rounded-xl bg-cinema",
            isVertical ? "aspect-[9/16]" : "aspect-video",
          )}
        >
          {/* Shows until YouTube's player paints over it. */}
          <LoaderCircle
            size={32}
            aria-hidden
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin text-on-cinema-2"
          />
          {isOpen && (
            <iframe
              src={getYoutubeEmbedUrl(videoId)}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="relative size-full"
            />
          )}
        </div>
      </dialog>
    </>
  );
}
