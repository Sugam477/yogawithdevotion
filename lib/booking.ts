import type { NavigationLink } from "@/lib/content/navigation";
import { env } from "@/lib/env";

const CAL_BASE_URL = "https://cal.com";

export const calUsername = env.NEXT_PUBLIC_CAL_USERNAME;

/**
 * The public booking page. Also used as the iframe source: Cal.com's `embed=true`
 * variant waits for their embed script, which we do not load.
 */
export function getCalBookingUrl(username: string): string {
  return `${CAL_BASE_URL}/${username}?layout=month_view`;
}

/**
 * "Book a session" goes to the embedded calendar once Cal.com is set up, and to
 * the contact section until then — so the button never leads nowhere.
 */
export const bookSessionLink: NavigationLink = {
  label: "Book a session",
  href: calUsername ? "/#book" : "/#contact",
};
