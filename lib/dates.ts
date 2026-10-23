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
