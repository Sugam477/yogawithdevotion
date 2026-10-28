import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { MoveDirection } from "@/lib/validations/course";
import type { SessionTypeFields } from "@/lib/validations/session-type";

export const ADMIN_SESSION_TYPES_PAGE_SIZE = 20;
// The home page shows every published session; a handful is the realistic number.
const PUBLIC_SESSION_TYPES_LIMIT = 12;

/** Expired after every session type change; the home page tags itself with it. */
export const SESSION_TYPES_CACHE_TAG = "session-types";

/** The published session types for the home page, in admin-chosen order. */
export async function getPublishedSessionTypes() {
  "use cache";
  cacheLife("max");
  cacheTag(SESSION_TYPES_CACHE_TAG);

  return db.sessionType.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: PUBLIC_SESSION_TYPES_LIMIT,
    select: {
      id: true,
      title: true,
      description: true,
      durationMinutes: true,
      priceInPaise: true,
      priceInCents: true,
    },
  });
}

export type PublicSessionType = Awaited<ReturnType<typeof getPublishedSessionTypes>>[number];

export async function getSessionTypesForAdmin(pageNumber: number) {
  const [sessionTypes, totalSessionTypeCount] = await db.$transaction([
    db.sessionType.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (pageNumber - 1) * ADMIN_SESSION_TYPES_PAGE_SIZE,
      take: ADMIN_SESSION_TYPES_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        isPublished: true,
        durationMinutes: true,
        priceInPaise: true,
        priceInCents: true,
        calEventSlug: true,
      },
    }),
    db.sessionType.count(),
  ]);
  return {
    sessionTypes,
    totalSessionTypeCount,
    pageCount: Math.max(1, Math.ceil(totalSessionTypeCount / ADMIN_SESSION_TYPES_PAGE_SIZE)),
  };
}

export async function getSessionTypeForAdmin(sessionTypeId: string) {
  return db.sessionType.findUnique({
    where: { id: sessionTypeId },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      durationMinutes: true,
      priceInPaise: true,
      priceInCents: true,
      calEventSlug: true,
      isPublished: true,
    },
  });
}

/** What checkout needs: that the session is for sale, its name and price in paise. */
export async function getPurchasableSessionType(sessionTypeId: string) {
  return db.sessionType.findFirst({
    where: { id: sessionTypeId, isPublished: true },
    select: { id: true, title: true, priceInPaise: true },
  });
}

/** The session type a Cal.com booking is for, by its event slug — published or not. */
export async function getSessionTypeByCalEventSlug(calEventSlug: string) {
  return db.sessionType.findUnique({ where: { calEventSlug }, select: { id: true } });
}

export async function countSessionTypePurchases(sessionTypeId: string) {
  return db.purchase.count({ where: { sessionTypeId } });
}

export async function hasSessionTypeWithSlug(slug: string, exceptSessionTypeId?: string) {
  const sessionType = await db.sessionType.findFirst({
    where: { slug, ...(exceptSessionTypeId ? { NOT: { id: exceptSessionTypeId } } : {}) },
    select: { id: true },
  });
  return Boolean(sessionType);
}

export async function hasSessionTypeWithCalEventSlug(calEventSlug: string, exceptSessionTypeId?: string) {
  const sessionType = await db.sessionType.findFirst({
    where: { calEventSlug, ...(exceptSessionTypeId ? { NOT: { id: exceptSessionTypeId } } : {}) },
    select: { id: true },
  });
  return Boolean(sessionType);
}

/** New session types go to the end of the list. */
export async function createSessionType(fields: SessionTypeFields) {
  const { _max } = await db.sessionType.aggregate({ _max: { sortOrder: true } });
  return db.sessionType.create({
    data: { ...fields, sortOrder: (_max.sortOrder ?? 0) + 1 },
    select: { id: true },
  });
}

export async function updateSessionType(sessionTypeId: string, fields: SessionTypeFields) {
  await db.sessionType.update({ where: { id: sessionTypeId }, data: fields });
}

export async function setSessionTypePublished(sessionTypeId: string, isPublished: boolean) {
  await db.sessionType.update({ where: { id: sessionTypeId }, data: { isPublished } });
}

/** Swaps a session type with its neighbour in the admin-chosen order. */
export async function moveSessionType(sessionTypeId: string, direction: MoveDirection) {
  const sessionType = await db.sessionType.findUnique({
    where: { id: sessionTypeId },
    select: { id: true, sortOrder: true },
  });
  if (!sessionType) return;

  const neighbour = await db.sessionType.findFirst({
    where: {
      sortOrder: direction === "up" ? { lt: sessionType.sortOrder } : { gt: sessionType.sortOrder },
    },
    orderBy: { sortOrder: direction === "up" ? "desc" : "asc" },
    select: { id: true, sortOrder: true },
  });
  if (!neighbour) return;

  await db.$transaction([
    db.sessionType.update({ where: { id: sessionType.id }, data: { sortOrder: neighbour.sortOrder } }),
    db.sessionType.update({ where: { id: neighbour.id }, data: { sortOrder: sessionType.sortOrder } }),
  ]);
}

export async function deleteSessionType(sessionTypeId: string) {
  await db.sessionType.delete({ where: { id: sessionTypeId } });
}
