/*
 * The weekly class timetable. Times are wall-clock times in the teacher's time
 * zone (lib/events.ts) — a class at 07:00 is at 07:00 every week, whatever the
 * date. Safe to import from client components.
 */

export const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const weekdayLabels: Record<Weekday, { short: string; long: string }> = {
  MON: { short: "Mon", long: "Monday" },
  TUE: { short: "Tue", long: "Tuesday" },
  WED: { short: "Wed", long: "Wednesday" },
  THU: { short: "Thu", long: "Thursday" },
  FRI: { short: "Fri", long: "Friday" },
  SAT: { short: "Sat", long: "Saturday" },
  SUN: { short: "Sun", long: "Sunday" },
};

/** What a time input sends: "07:00". */
export const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const MINUTES_PER_DAY = 24 * 60;

export function getMinutesSinceMidnight(clockTime: string): number {
  const [hours, minutes] = clockTime.split(":").map(Number);
  return hours * 60 + minutes;
}

/** True when a class starting then and lasting that long finishes by midnight. */
export function endsBeforeMidnight(startTime: string, durationMinutes: number): boolean {
  return getMinutesSinceMidnight(startTime) + durationMinutes <= MINUTES_PER_DAY;
}

// A fixed UTC day, so formatting a wall-clock time never shifts it.
const clockTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "UTC",
  hour: "numeric",
  minute: "2-digit",
});

function toFormattableDate(minutesSinceMidnight: number): Date {
  return new Date(Date.UTC(2000, 0, 1, 0, minutesSinceMidnight));
}

/** "07:00" for 60 minutes → "7:00 – 8:00 am". */
export function formatClassTime(startTime: string, durationMinutes: number): string {
  const startMinutes = getMinutesSinceMidnight(startTime);
  return clockTimeFormatter.formatRange(
    toFormattableDate(startMinutes),
    toFormattableDate(startMinutes + durationMinutes),
  );
}
