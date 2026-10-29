/*
 * The service pages (/yoga, /mat-pilates, …). Each is an admin-editable content
 * block; this registry ties its key to its public path and name. A page's key
 * matches the slug of its card in the "home.services" block, which is how the
 * card links to it. Safe to import from client components.
 */

export const SERVICE_PAGES = {
  yoga: { blockKey: "service.yoga", path: "/yoga", title: "Yoga classes", callToAction: "book" },
  "mat-pilates": {
    blockKey: "service.mat-pilates",
    path: "/mat-pilates",
    title: "Mat Pilates",
    callToAction: "book",
  },
  "sound-healing": {
    blockKey: "service.sound-healing",
    path: "/sound-healing",
    title: "Sound healing",
    callToAction: "book",
  },
  "workshops-and-retreats": {
    blockKey: "service.workshops-and-retreats",
    path: "/workshops-and-retreats",
    title: "Workshops & retreats",
    // Group sessions are planned together first, so this page leads to an enquiry.
    callToAction: "enquire",
  },
} as const;

export type ServicePageName = keyof typeof SERVICE_PAGES;
export type ServicePageDefinition = (typeof SERVICE_PAGES)[ServicePageName];
export type ServicePageBlockKey = ServicePageDefinition["blockKey"];

export const SERVICE_PAGE_NAMES = Object.keys(SERVICE_PAGES) as ServicePageName[];

/** The page for a service card's slug, or undefined when that service has none. */
export function findServicePage(serviceSlug: string): ServicePageDefinition | undefined {
  return Object.hasOwn(SERVICE_PAGES, serviceSlug)
    ? SERVICE_PAGES[serviceSlug as ServicePageName]
    : undefined;
}
