"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useRef, useState } from "react";
import { useActiveTheme } from "@/lib/use-active-theme";

const CAL_NAMESPACE = "booking";
// Start loading a little before the calendar scrolls into view.
const PRELOAD_MARGIN = "400px";

/** The brand colour from the design tokens, so the calendar matches without a hex in code. */
function readBrandColor(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--saffron").trim();
}

/**
 * Cal.com's official inline embed. It grows to fit its content (no scroll box
 * inside the page on phones) and follows the site's light or dark theme. Its
 * script loads only when the visitor scrolls near the calendar.
 */
export function BookingCalendar({ calUsername }: { calUsername: string }) {
  const activeTheme = useActiveTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Syncing with Cal.com's widget, an external system — not data fetching.
  useEffect(() => {
    if (!isNearViewport || !activeTheme) return;
    let isCancelled = false;
    getCalApi({ namespace: CAL_NAMESPACE }).then((calApi) => {
      if (isCancelled) return;
      const brandColor = readBrandColor();
      calApi("ui", {
        theme: activeTheme,
        layout: "month_view",
        hideEventTypeDetails: false,
        cssVarsPerTheme: { light: { "cal-brand": brandColor }, dark: { "cal-brand": brandColor } },
      });
    });
    return () => {
      isCancelled = true;
    };
  }, [isNearViewport, activeTheme]);

  return (
    <div ref={containerRef} className="min-h-[560px]">
      {isNearViewport && activeTheme && (
        // Cal.com fixes the theme into the calendar's address when it loads, so a
        // theme switch reloads it (keyed by theme) rather than leaving it mismatched.
        <Cal
          key={activeTheme}
          namespace={CAL_NAMESPACE}
          calLink={calUsername}
          config={{ layout: "month_view", theme: activeTheme, "ui.color-scheme": activeTheme }}
          className="w-full"
        />
      )}
    </div>
  );
}
