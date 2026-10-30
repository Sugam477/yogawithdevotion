import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { EventFields, EventListView } from "@/lib/validations/event";

export const ADMIN_EVENTS_PAGE_SIZE = 20;
export const UPCOMING_EVENTS_LIMIT = 6;

/** Expired after every event change; the public schedule tags itself with it. */
export const EVENTS_CACHE_TAG = "events";

/**
 * Published events that haven't ended, soonest first. Cached for hours rather
 * than forever, so a finished event drops off even when nobody edits anything.
 */
export async function getUpcomingEvents() {
  "use cache";
  cacheLife("hours");
  cacheTag(EVENTS_CACHE_TAG);

  return db.event.findMany({
    where: { isPublished: true, endsAt: { gte: new Date() } },
    orderBy: { startsAt: "asc" },
    take: UPCOMING_EVENTS_LIMIT,
    select: {
      id: true,
      kind: true,
      title: true,
      description: true,
      startsAt: true,
      endsAt: true,
      isOnline: true,
      location: true,
      priceInPaise: true,
      priceInCents: true,
      registrationUrl: true,
      imageUrl: true,
      imageFraming: true,
    },
  });
}

export type UpcomingEvent = Awaited<ReturnType<typeof getUpcomingEvents>>[number];

/** Upcoming events soonest first; past events most recent first. */
export async function getEventsForAdmin(view: EventListView, pageNumber: number) {
  const now = new Date();
  const where = view === "upcoming" ? { endsAt: { gte: now } } : { endsAt: { lt: now } };

  const [events, totalEventCount] = await db.$transaction([
    db.event.findMany({
      where,
      orderBy: { startsAt: view === "upcoming" ? "asc" : "desc" },
      skip: (pageNumber - 1) * ADMIN_EVENTS_PAGE_SIZE,
      take: ADMIN_EVENTS_PAGE_SIZE,
      select: {
        id: true,
        kind: true,
        title: true,
        startsAt: true,
        endsAt: true,
        isOnline: true,
        location: true,
        isPublished: true,
      },
    }),
    db.event.count({ where }),
  ]);
  return {
    events,
    totalEventCount,
    pageCount: Math.max(1, Math.ceil(totalEventCount / ADMIN_EVENTS_PAGE_SIZE)),
  };
}

export async function getEventForAdmin(eventId: string) {
  return db.event.findUnique({
    where: { id: eventId },
    select: {
      id: true,
      kind: true,
      title: true,
      description: true,
      startsAt: true,
      endsAt: true,
      isOnline: true,
      location: true,
      priceInPaise: true,
      priceInCents: true,
      registrationUrl: true,
      imageUrl: true,
      imageFraming: true,
      isPublished: true,
    },
  });
}

export async function createEvent(fields: EventFields) {
  return db.event.create({ data: fields, select: { id: true } });
}

export async function updateEvent(eventId: string, fields: EventFields) {
  await db.event.update({ where: { id: eventId }, data: fields });
}

export async function setEventPublished(eventId: string, isPublished: boolean) {
  await db.event.update({ where: { id: eventId }, data: { isPublished } });
}

export async function deleteEvent(eventId: string) {
  await db.event.delete({ where: { id: eventId } });
}
