import type { SessionBookingStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

export const ADMIN_SESSION_BOOKINGS_PAGE_SIZE = 25;
const STUDENT_SESSION_BOOKINGS_LIMIT = 50;

/** One paid session, with what a booking page and an access check need. */
export async function getSessionBookingForScheduling(sessionBookingId: string) {
  return db.sessionBooking.findUnique({
    where: { id: sessionBookingId },
    select: {
      id: true,
      userId: true,
      status: true,
      startsAt: true,
      sessionType: { select: { title: true, durationMinutes: true, calEventSlug: true } },
    },
  });
}

/** An unused paid session of this type, so checkout can offer it instead of taking money twice. */
export async function getUnscheduledSessionBooking(userId: string, sessionTypeId: string) {
  return db.sessionBooking.findFirst({
    where: { userId, sessionTypeId, status: "AWAITING_SCHEDULE" },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
}

/** A student's paid sessions: ones still to schedule first, then the most recent. */
export async function getSessionBookingsForStudent(userId: string) {
  return db.sessionBooking.findMany({
    where: { userId },
    orderBy: [{ status: "asc" }, { startsAt: "desc" }, { createdAt: "desc" }],
    take: STUDENT_SESSION_BOOKINGS_LIMIT,
    select: {
      id: true,
      status: true,
      startsAt: true,
      sessionType: { select: { title: true, durationMinutes: true } },
    },
  });
}

/** Every paid session, newest first, with who it's for — the admin's bookings list. */
export async function getSessionBookingsForAdmin(pageNumber: number) {
  const [sessionBookings, totalSessionBookingCount] = await db.$transaction([
    db.sessionBooking.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (pageNumber - 1) * ADMIN_SESSION_BOOKINGS_PAGE_SIZE,
      take: ADMIN_SESSION_BOOKINGS_PAGE_SIZE,
      select: {
        id: true,
        status: true,
        startsAt: true,
        createdAt: true,
        sessionType: { select: { id: true, title: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    db.sessionBooking.count(),
  ]);
  return {
    sessionBookings,
    totalSessionBookingCount,
    pageCount: Math.max(1, Math.ceil(totalSessionBookingCount / ADMIN_SESSION_BOOKINGS_PAGE_SIZE)),
  };
}

/** Booked sessions still to come, soonest first, and how many there are — for the overview. */
export async function getUpcomingSessionBookings(limit: number, now: Date = new Date()) {
  const where = { status: "SCHEDULED", startsAt: { gte: now } } as const;
  const [sessionBookings, upcomingSessionBookingCount] = await db.$transaction([
    db.sessionBooking.findMany({
      where,
      orderBy: [{ startsAt: "asc" }, { id: "asc" }],
      take: limit,
      select: {
        id: true,
        startsAt: true,
        sessionType: { select: { title: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    db.sessionBooking.count({ where }),
  ]);
  return { sessionBookings, upcomingSessionBookingCount };
}

export type ClaimResult = "claimed" | "already-claimed-by-this-booking" | "not-claimable";

/**
 * Links a Cal.com booking to the paid session it was made for, exactly once.
 * The status condition makes it atomic: two bookings racing for one paid
 * session can't both win — the loser gets "not-claimable" and is cancelled.
 */
export async function claimSessionBooking(input: {
  sessionBookingId: string;
  sessionTypeId: string;
  calBookingUid: string;
  startsAt: Date;
}): Promise<ClaimResult> {
  const alreadyLinked = await db.sessionBooking.findUnique({
    where: { calBookingUid: input.calBookingUid },
    select: { id: true },
  });
  // A retried webhook for a booking we already recorded.
  if (alreadyLinked) {
    return alreadyLinked.id === input.sessionBookingId ? "already-claimed-by-this-booking" : "not-claimable";
  }

  const { count } = await db.sessionBooking.updateMany({
    where: {
      id: input.sessionBookingId,
      sessionTypeId: input.sessionTypeId,
      status: "AWAITING_SCHEDULE" satisfies SessionBookingStatus,
    },
    data: { status: "SCHEDULED", calBookingUid: input.calBookingUid, startsAt: input.startsAt },
  });
  return count === 1 ? "claimed" : "not-claimable";
}

/**
 * Moves a scheduled session to its rescheduled Cal.com booking. Found by the
 * old booking's uid; returns false when that uid isn't one of ours.
 */
export async function moveSessionBookingToRescheduledBooking(input: {
  previousCalBookingUid: string;
  calBookingUid: string;
  startsAt: Date;
}): Promise<boolean> {
  const { count } = await db.sessionBooking.updateMany({
    where: { calBookingUid: input.previousCalBookingUid, status: "SCHEDULED" },
    data: { calBookingUid: input.calBookingUid, startsAt: input.startsAt },
  });
  return count === 1;
}

/**
 * A cancelled Cal.com booking frees its paid session, so the student can pick
 * another time. A uid we don't know (e.g. an unpaid booking we cancelled) changes nothing.
 */
export async function releaseSessionBooking(calBookingUid: string) {
  await db.sessionBooking.updateMany({
    where: { calBookingUid, status: "SCHEDULED" },
    data: { status: "AWAITING_SCHEDULE", calBookingUid: null, startsAt: null },
  });
}
