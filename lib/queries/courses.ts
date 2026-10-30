import { cacheLife, cacheTag } from "next/cache";
import type { CourseStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { CourseFields, MoveDirection } from "@/lib/validations/course";

export const ADMIN_COURSES_PAGE_SIZE = 20;
export const PUBLIC_COURSES_PAGE_SIZE = 12;

/** Expired after every course or lesson change; public course queries tag themselves with it. */
export const COURSES_CACHE_TAG = "courses";

/**
 * One page of the public library, with each course's lesson count and total
 * length. Two queries for the whole page, never one per course.
 */
export async function getPublishedCourses(pageNumber: number) {
  "use cache";
  cacheLife("max");
  cacheTag(COURSES_CACHE_TAG);

  const where = { status: "PUBLISHED" as const };
  const [courses, totalCourseCount] = await db.$transaction([
    db.course.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (pageNumber - 1) * PUBLIC_COURSES_PAGE_SIZE,
      take: PUBLIC_COURSES_PAGE_SIZE,
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        priceInPaise: true,
        priceInCents: true,
        compareAtInPaise: true,
        compareAtInCents: true,
        thumbnailUrl: true,
        thumbnailFraming: true,
      },
    }),
    db.course.count({ where }),
  ]);

  const lessonTotals = await db.lesson.groupBy({
    by: ["courseId"],
    where: { courseId: { in: courses.map((course) => course.id) } },
    _count: { _all: true },
    _sum: { durationSeconds: true },
  });
  const totalsByCourseId = new Map(
    lessonTotals.map((totals) => [
      totals.courseId,
      { lessonCount: totals._count._all, totalDurationSeconds: totals._sum.durationSeconds ?? 0 },
    ]),
  );

  return {
    courses: courses.map((course) => ({
      ...course,
      ...(totalsByCourseId.get(course.id) ?? { lessonCount: 0, totalDurationSeconds: 0 }),
    })),
    pageCount: Math.max(1, Math.ceil(totalCourseCount / PUBLIC_COURSES_PAGE_SIZE)),
  };
}

export type PublicCourseSummary = Awaited<ReturnType<typeof getPublishedCourses>>["courses"][number];

/**
 * A published course and its curriculum for the public page. Never selects
 * videoId: entitlement is not known here, and you cannot leak what you never loaded.
 */
export async function getPublishedCourseBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(COURSES_CACHE_TAG);

  return db.course.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      priceInPaise: true,
      priceInCents: true,
      compareAtInPaise: true,
      compareAtInCents: true,
      thumbnailUrl: true,
      thumbnailFraming: true,
      lessons: {
        orderBy: { position: "asc" },
        select: { id: true, title: true, description: true, durationSeconds: true, isPreview: true },
      },
    },
  });
}

export type PublicCourse = NonNullable<Awaited<ReturnType<typeof getPublishedCourseBySlug>>>;

/** Slugs for the sitemap and static generation. */
export async function getPublishedCourseSlugs() {
  "use cache";
  cacheLife("max");
  cacheTag(COURSES_CACHE_TAG);

  return db.course.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, updatedAt: true },
  });
}

export async function getCoursesForAdmin(pageNumber: number) {
  const [courses, totalCourseCount] = await db.$transaction([
    db.course.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (pageNumber - 1) * ADMIN_COURSES_PAGE_SIZE,
      take: ADMIN_COURSES_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        priceInPaise: true,
        priceInCents: true,
        _count: { select: { lessons: true } },
      },
    }),
    db.course.count(),
  ]);
  return {
    courses,
    totalCourseCount,
    pageCount: Math.max(1, Math.ceil(totalCourseCount / ADMIN_COURSES_PAGE_SIZE)),
  };
}

/** Everything the admin edit page needs, lessons included, in one query. */
export async function getCourseForAdmin(courseId: string) {
  return db.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      priceInPaise: true,
      priceInCents: true,
      compareAtInPaise: true,
      compareAtInCents: true,
      thumbnailUrl: true,
      thumbnailFraming: true,
      status: true,
      lessons: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          position: true,
          isPreview: true,
          durationSeconds: true,
          videoId: true,
        },
      },
    },
  });
}

export async function hasCourseWithSlug(slug: string, exceptCourseId?: string) {
  const course = await db.course.findFirst({
    where: { slug, ...(exceptCourseId ? { NOT: { id: exceptCourseId } } : {}) },
    select: { id: true },
  });
  return Boolean(course);
}

/** New courses go to the end of the list. */
export async function createCourse(fields: CourseFields) {
  const { _max } = await db.course.aggregate({ _max: { sortOrder: true } });
  return db.course.create({
    data: { ...fields, sortOrder: (_max.sortOrder ?? 0) + 1 },
    select: { id: true },
  });
}

export async function updateCourse(courseId: string, fields: CourseFields) {
  await db.course.update({ where: { id: courseId }, data: fields });
}

export async function setCourseStatus(courseId: string, status: CourseStatus) {
  await db.course.update({ where: { id: courseId }, data: { status } });
}

/** Swaps a course with its neighbour in the admin-chosen order. */
export async function moveCourse(courseId: string, direction: MoveDirection) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    select: { id: true, sortOrder: true },
  });
  if (!course) return;

  const neighbour = await db.course.findFirst({
    where: { sortOrder: direction === "up" ? { lt: course.sortOrder } : { gt: course.sortOrder } },
    orderBy: { sortOrder: direction === "up" ? "desc" : "asc" },
    select: { id: true, sortOrder: true },
  });
  if (!neighbour) return;

  await db.$transaction([
    db.course.update({ where: { id: course.id }, data: { sortOrder: neighbour.sortOrder } }),
    db.course.update({ where: { id: neighbour.id }, data: { sortOrder: course.sortOrder } }),
  ]);
}

/** What checkout needs: that the course is for sale, its name and its price in paise. */
export async function getPurchasableCourse(courseId: string) {
  return db.course.findFirst({
    where: { id: courseId, status: "PUBLISHED" },
    select: { id: true, slug: true, title: true, priceInPaise: true },
  });
}

export async function countCoursePurchases(courseId: string) {
  return db.purchase.count({ where: { courseId } });
}

/** Lessons and their progress go with it (cascade). Purchases block it (restrict). */
export async function deleteCourse(courseId: string) {
  await db.course.delete({ where: { id: courseId } });
}
