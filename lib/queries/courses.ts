import type { CourseStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { CourseFields, MoveDirection } from "@/lib/validations/course";

export const ADMIN_COURSES_PAGE_SIZE = 20;

/** Expired after every course or lesson change; public course queries tag themselves with it. */
export const COURSES_CACHE_TAG = "courses";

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

export async function countCoursePurchases(courseId: string) {
  return db.purchase.count({ where: { courseId } });
}

/** Lessons and their progress go with it (cascade). Purchases block it (restrict). */
export async function deleteCourse(courseId: string) {
  await db.course.delete({ where: { id: courseId } });
}
