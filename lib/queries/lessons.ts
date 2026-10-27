import { db } from "@/lib/db";
import type { LessonFields, MoveDirection } from "@/lib/validations/course";

/** Only what the entitlement check needs — deliberately not videoId. */
export async function getLessonAccessFields(lessonId: string) {
  return db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true, isPreview: true, course: { select: { status: true } } },
  });
}

/**
 * The one query that reads videoId for playback. Call it only with a lesson
 * canWatchLesson has just allowed (CLAUDE.md §5).
 */
export async function getLessonForPlayer(lessonId: string) {
  return db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, title: true, description: true, durationSeconds: true, videoId: true },
  });
}

export async function getLessonForAdmin(lessonId: string) {
  return db.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      courseId: true,
      title: true,
      description: true,
      durationSeconds: true,
      isPreview: true,
      course: { select: { title: true } },
    },
  });
}

/** New lessons go to the end of their course. */
export async function createLesson(courseId: string, fields: LessonFields) {
  const { _max } = await db.lesson.aggregate({
    where: { courseId },
    _max: { position: true },
  });
  return db.lesson.create({
    data: { ...fields, courseId, position: (_max.position ?? 0) + 1 },
    select: { id: true },
  });
}

export async function updateLesson(lessonId: string, fields: LessonFields) {
  await db.lesson.update({ where: { id: lessonId }, data: fields });
}

export async function deleteLesson(lessonId: string) {
  await db.lesson.delete({ where: { id: lessonId } });
}

/** Swaps a lesson with its neighbour within the same course. */
export async function moveLesson(lessonId: string, direction: MoveDirection) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true, position: true },
  });
  if (!lesson) return;

  const neighbour = await db.lesson.findFirst({
    where: {
      courseId: lesson.courseId,
      position: direction === "up" ? { lt: lesson.position } : { gt: lesson.position },
    },
    orderBy: { position: direction === "up" ? "desc" : "asc" },
    select: { id: true, position: true },
  });
  if (!neighbour) return;

  await db.$transaction([
    db.lesson.update({ where: { id: lesson.id }, data: { position: neighbour.position } }),
    db.lesson.update({ where: { id: neighbour.id }, data: { position: lesson.position } }),
  ]);
}
