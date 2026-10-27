import { db } from "@/lib/db";

/*
 * Lesson progress: one row per student per lesson, the fastest-growing table
 * (CONVENTIONS.md §13). Every query here is scoped to one user.
 */

export async function setLessonCompleted(userId: string, lessonId: string, isCompleted: boolean) {
  const completedAt = isCompleted ? new Date() : null;
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, completedAt },
    update: { completedAt },
  });
}

/** Touches the row so "continue where you left off" knows the latest lesson opened. */
export async function recordLessonOpened(userId: string, lessonId: string) {
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId },
    update: { updatedAt: new Date() },
  });
}

export async function getCompletedLessonIds(userId: string, courseId: string): Promise<Set<string>> {
  const rows = await db.lessonProgress.findMany({
    where: { userId, completedAt: { not: null }, lesson: { courseId } },
    select: { lessonId: true },
  });
  return new Set(rows.map((row) => row.lessonId));
}

/** The lesson this user opened most recently, in a course that is still published. */
export async function getLastOpenedLesson(userId: string) {
  return db.lessonProgress.findFirst({
    where: { userId, lesson: { course: { status: "PUBLISHED" } } },
    orderBy: { updatedAt: "desc" },
    select: { lesson: { select: { id: true, title: true, course: { select: { slug: true, title: true } } } } },
  });
}
