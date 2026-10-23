"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type CarouselProps = {
  /** Names the region for screen readers, e.g. "Student testimonials". */
  label: string;
  /** One <li> per slide. Slide widths come from the className on each <li>. */
  children: ReactNode;
};

const arrowButtonClassName =
  "grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-saffron-line hover:text-saffron-ink disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron";

/**
 * A horizontal row of slides the browser scrolls natively: swipe on phones,
 * arrows on larger screens. No autoplay — readers move at their own pace.
 */
export function Carousel({ label, children }: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function updateArrowStates() {
      if (!track) return;
      // A pixel of tolerance: scroll positions are fractional on high-density screens.
      setCanScrollBack(track.scrollLeft > 1);
      setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
    }

    updateArrowStates();
    track.addEventListener("scroll", updateArrowStates, { passive: true });
    const resizeObserver = new ResizeObserver(updateArrowStates);
    resizeObserver.observe(track);
    return () => {
      track.removeEventListener("scroll", updateArrowStates);
      resizeObserver.disconnect();
    };
  }, []);

  function scrollByOnePage(direction: "back" | "forward") {
    const track = trackRef.current;
    if (!track) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: (direction === "forward" ? 1 : -1) * track.clientWidth,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section aria-roledescription="carousel" aria-label={label}>
      <div className="mb-6 hidden justify-end gap-3 sm:flex">
        <button
          type="button"
          onClick={() => scrollByOnePage("back")}
          disabled={!canScrollBack}
          aria-label="Previous"
          className={arrowButtonClassName}
        >
          <ArrowLeft size={18} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scrollByOnePage("forward")}
          disabled={!canScrollForward}
          aria-label="Next"
          className={arrowButtonClassName}
        >
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
      <ul
        ref={trackRef}
        className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] md:-mx-10 md:scroll-px-10 md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </section>
  );
}
