import { db } from "@/lib/db";

/** Only what the entitlement check needs — deliberately not videoId. */
export async function getLessonAccessFields(lessonId: string) {
  return db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true, isPreview: true },
  });
}
