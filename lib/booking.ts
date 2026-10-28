import type { NavigationLink } from "@/lib/content/navigation";
import { env } from "@/lib/env";

const CAL_BASE_URL = "https://cal.com";

export const calUsername = env.NEXT_PUBLIC_CAL_USERNAME;

/** The public booking page: the fallback link under the embedded calendar. */
export function getCalBookingUrl(username: string): string {
  return `${CAL_BASE_URL}/${username}?layout=month_view`;
}

/** The Cal.com link of one event type, as the embed takes it: "<username>/<event-slug>". */
export function getCalEventLink(username: string, calEventSlug: string): string {
  return `${username}/${calEventSlug}`;
}

/** "cal.com/shradha/", shown to the admin as a hint for where event slugs come from. */
export function getCalProfileUrlForDisplay(username: string): string {
  return `cal.com/${username}/`;
}

/**
 * "Book a session" goes to the embedded calendar once Cal.com is set up, and to
 * the contact section until then — so the button never leads nowhere.
 */
export const bookSessionLink: NavigationLink = {
  label: "Book a session",
  href: calUsername ? "/#book" : "/#contact",
};
