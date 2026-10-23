import { db } from "@/lib/db";

export async function hasCompletedPurchase(userId: string, courseId: string) {
  const purchase = await db.purchase.findFirst({
    where: { userId, courseId, status: "COMPLETED" },
    select: { id: true },
  });
  return Boolean(purchase);
}

const OWNED_COURSES_LIMIT = 100;

/**
 * The published courses a user has bought, with lesson and completion counts —
 * three queries in all, however many courses they own.
 */
export async function getOwnedCoursesWithProgress(userId: string) {
  const purchases = await db.purchase.findMany({
    where: { userId, status: "COMPLETED", course: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    distinct: ["courseId"],
    take: OWNED_COURSES_LIMIT,
    select: {
      course: {
        select: { id: true, slug: true, title: true, thumbnailUrl: true, _count: { select: { lessons: true } } },
      },
    },
  });
  const courseIds = purchases.map((purchase) => purchase.course.id);

  const [firstLessons, completedRows] = await Promise.all([
    db.lesson.findMany({
      where: { courseId: { in: courseIds } },
      orderBy: [{ courseId: "asc" }, { position: "asc" }],
      distinct: ["courseId"],
      select: { id: true, courseId: true },
    }),
    db.lessonProgress.findMany({
      where: { userId, completedAt: { not: null }, lesson: { courseId: { in: courseIds } } },
      select: { lesson: { select: { courseId: true } } },
    }),
  ]);

  const firstLessonIdByCourseId = new Map(firstLessons.map((lesson) => [lesson.courseId, lesson.id]));
  const completedCountByCourseId = new Map<string, number>();
  for (const row of completedRows) {
    const courseId = row.lesson.courseId;
    completedCountByCourseId.set(courseId, (completedCountByCourseId.get(courseId) ?? 0) + 1);
  }

  return purchases.map(({ course }) => ({
    id: course.id,
    slug: course.slug,
    title: course.title,
    thumbnailUrl: course.thumbnailUrl,
    lessonCount: course._count.lessons,
    completedLessonCount: completedCountByCourseId.get(course.id) ?? 0,
    firstLessonId: firstLessonIdByCourseId.get(course.id) ?? null,
  }));
}
