import { formatDuration } from "@/lib/duration";

/** "8 lessons · 2 h 30 min", or just "8 lessons" while lengths aren't set. */
export function formatCourseLength(lessonCount: number, totalDurationSeconds: number): string {
  const lessonLabel = lessonCount === 1 ? "1 lesson" : `${lessonCount} lessons`;
  return totalDurationSeconds > 0 ? `${lessonLabel} · ${formatDuration(totalDurationSeconds)}` : lessonLabel;
}
