/** The teacher's time zone. Dates and times across the site are shown in it, labelled. */
export const SITE_TIME_ZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: SITE_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "23 Oct 2026". */
export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

/** Midnight on the 1st of this month, in the site's time zone (India has no daylight saving). */
export function getStartOfCurrentMonth(now: Date = new Date()): Date {
  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: SITE_TIME_ZONE, year: "numeric", month: "2-digit" })
    .format(now)
    .split("-");
  return new Date(`${year}-${month}-01T00:00:00+05:30`);
}

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: SITE_TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "Fri, 30 Oct 2026, 9:00 am IST" — labelled, so students abroad can convert. */
export function formatDateTime(date: Date): string {
  return `${dateTimeFormatter.format(date)} IST`;
}
