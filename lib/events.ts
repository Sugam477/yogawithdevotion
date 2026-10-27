import type { EventKind } from "@/generated/prisma/enums";
import { SITE_TIME_ZONE } from "@/lib/dates";

/*
 * Event kinds and times. Times are stored in UTC and entered and shown in the
 * teacher's own time zone, labelled, so students abroad can convert.
 * Safe to import from client components: no server-only dependencies.
 */

export const EVENT_TIME_ZONE = SITE_TIME_ZONE;

export const EVENT_KINDS = ["WORKSHOP", "RETREAT", "LIVE_CLASS"] as const satisfies readonly EventKind[];

export const eventKindLabels: Record<EventKind, string> = {
  WORKSHOP: "Workshop",
  RETREAT: "Retreat",
  LIVE_CLASS: "Live class",
};

/** What a datetime-local input sends: "2026-11-15T07:00". */
export const LOCAL_DATE_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

const zonedPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EVENT_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function getZonedParts(date: Date) {
  const parts = zonedPartsFormatter.formatToParts(date);
  const readPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";
  return {
    year: readPart("year"),
    month: readPart("month"),
    day: readPart("day"),
    hour: readPart("hour"),
    minute: readPart("minute"),
  };
}

/** How far the event time zone is ahead of UTC at that moment, in milliseconds. */
function getTimeZoneOffsetInMilliseconds(date: Date): number {
  const parts = getZonedParts(date);
  const zonedTimeAsUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
  );
  const wholeMinute = Math.floor(date.getTime() / 60_000) * 60_000;
  return zonedTimeAsUtc - wholeMinute;
}

/** "2026-11-15T07:00" in the event time zone → the UTC moment. Null if malformed or impossible. */
export function parseLocalDateTime(localDateTime: string): Date | null {
  const match = LOCAL_DATE_TIME_PATTERN.exec(localDateTime);
  if (!match) return null;

  const [, year, month, day, hour, minute] = match.map(Number);
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const date = new Date(wallClockAsUtc - getTimeZoneOffsetInMilliseconds(new Date(wallClockAsUtc)));

  // Rejects dates like 31 February, which Date.UTC silently rolls over.
  return formatForDateTimeInput(date) === localDateTime ? date : null;
}

/** The UTC moment → "2026-11-15T07:00" in the event time zone, for pre-filling a form. */
export function formatForDateTimeInput(date: Date): string {
  const parts = getZonedParts(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

function getZonedDateKey(date: Date): string {
  const parts = getZonedParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

const dayAndTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: EVENT_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: EVENT_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/**
 * "Sun, 15 Nov, 7:00 – 9:00 am IST" for a single day; "Sun, 15 – Wed, 18 Nov 2026"
 * when it runs over several days, as retreats do.
 */
export function formatEventDates(startsAt: Date, endsAt: Date): string {
  const isSingleDay = getZonedDateKey(startsAt) === getZonedDateKey(endsAt);
  return isSingleDay
    ? dayAndTimeFormatter.formatRange(startsAt, endsAt)
    : dayFormatter.formatRange(startsAt, endsAt);
}
