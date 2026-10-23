/*
 * Site navigation. Kept in code, not the database: structure changes rarely
 * and with a deploy (ARCHITECTURE_PLAN.md §4). The anchors match the service
 * slugs in the "home.services" content block.
 */

export type NavigationLink = { label: string; href: string };

export const navigationLinks: NavigationLink[] = [
  { label: "About me", href: "/#about" },
  { label: "Yoga", href: "/#yoga" },
  { label: "Mat Pilates", href: "/#mat-pilates" },
  { label: "Sound healing", href: "/#sound-healing" },
  { label: "Workshops & retreats", href: "/#workshops" },
  { label: "Contact", href: "/#contact" },
];

/** Where "Enquire now" and workshop enquiries go. Booking lives in lib/booking.ts. */
export const contactLink: NavigationLink = { label: "Contact", href: "/#contact" };

export const coursesLink: NavigationLink = { label: "Video courses", href: "/courses" };

export const pdfProgramsLink: NavigationLink = { label: "PDF programs", href: "/pdf-programs" };
export const studioEssentialsLink: NavigationLink = {
  label: "Studio essentials",
  href: "/studio-essentials",
};
