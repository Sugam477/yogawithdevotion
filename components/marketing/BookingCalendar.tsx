"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useRef, useState } from "react";
import { useActiveTheme } from "@/lib/use-active-theme";

const CAL_NAMESPACE = "booking";
// Start loading a little before the calendar scrolls into view.
const PRELOAD_MARGIN = "400px";

/**
 * Cal.com's colour variables, filled from our design tokens for the theme now
 * showing, so the calendar matches the page without a hex in code.
 */
function readCalColors(): Record<string, string> {
  const tokens = getComputedStyle(document.documentElement);
  const readToken = (name: string) => tokens.getPropertyValue(name).trim();
  return {
    "cal-brand": readToken("--saffron"),
    "cal-bg": readToken("--surface"),
    "cal-bg-muted": readToken("--sand"),
    "cal-bg-subtle": readToken("--sand"),
    "cal-border": readToken("--line"),
    "cal-border-subtle": readToken("--line"),
  };
}

type BookingCalendarProps = {
  /** "<username>" for the whole booking page, "<username>/<event-slug>" for one event type. */
  calLink: string;
  /** Fills in the booking form for a signed-in student. */
  attendee?: { name: string; email: string };
  /** Saved on the Cal.com booking and sent back in its webhook (lib/cal.ts). */
  bookingMetadata?: Record<string, string>;
  onBookingSuccessful?: () => void;
};

/**
 * Cal.com's official inline embed. It grows to fit its content (no scroll box
 * inside the page on phones) and follows the site's light or dark theme. Its
 * script loads only when the visitor scrolls near the calendar.
 */
export function BookingCalendar({ calLink, attendee, bookingMetadata, onBookingSuccessful }: BookingCalendarProps) {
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
      // Read after the theme switch, so they are the tokens of the theme now showing.
      const calColors = readCalColors();
      calApi("ui", {
        theme: activeTheme,
        layout: "month_view",
        hideEventTypeDetails: false,
        cssVarsPerTheme: { light: calColors, dark: calColors },
      });
      if (onBookingSuccessful) {
        calApi("on", { action: "bookingSuccessfulV2", callback: onBookingSuccessful });
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [isNearViewport, activeTheme, onBookingSuccessful]);

  // Cal.com reads metadata from "metadata[key]" query parameters on the booking page.
  const metadataConfig = Object.fromEntries(
    Object.entries(bookingMetadata ?? {}).map(([key, value]) => [`metadata[${key}]`, value]),
  );

  return (
    <div ref={containerRef} className="min-h-140">
      {isNearViewport && activeTheme && (
        // Cal.com fixes the theme into the calendar's address when it loads, so a
        // theme switch reloads it (keyed by theme) rather than leaving it mismatched.
        <Cal
          key={activeTheme}
          namespace={CAL_NAMESPACE}
          calLink={calLink}
          config={{
            layout: "month_view",
            theme: activeTheme,
            "ui.color-scheme": activeTheme,
            ...(attendee ? { name: attendee.name, email: attendee.email } : {}),
            ...metadataConfig,
          }}
          className="w-full"
        />
      )}
    </div>
  );
}
