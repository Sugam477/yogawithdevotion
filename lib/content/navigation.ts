/*
 * Site navigation. Kept in code, not the database: structure changes rarely
 * and with a deploy (ARCHITECTURE_PLAN.md §4). Services link to their own
 * pages: real URLs are what search engines rank.
 */

import { SERVICE_PAGES } from "@/lib/content/service-pages";

export type NavigationLink = { label: string; href: string };

export const blogLink: NavigationLink = { label: "Blog", href: "/blog" };

export const navigationLinks: NavigationLink[] = [
  { label: "About me", href: "/about" },
  { label: "Yoga", href: SERVICE_PAGES.yoga.path },
  { label: "Mat Pilates", href: SERVICE_PAGES["mat-pilates"].path },
  { label: "Sound healing", href: SERVICE_PAGES["sound-healing"].path },
  { label: "Workshops & retreats", href: SERVICE_PAGES["workshops-and-retreats"].path },
  blogLink,
  { label: "Contact", href: "/contact" },
];

/** Where "Enquire now" and workshop enquiries go. Booking lives in lib/booking.ts. */
export const contactLink: NavigationLink = { label: "Contact", href: "/contact" };

export const coursesLink: NavigationLink = { label: "Video courses", href: "/courses" };

export const pdfProgramsLink: NavigationLink = { label: "PDF programs", href: "/pdf-programs" };
export const studioEssentialsLink: NavigationLink = {
  label: "Studio essentials",
  href: "/studio-essentials",
};
