import { Lock, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export type CurriculumLesson = {
  id: string;
  title: string;
  description: string | null;
  /** e.g. "12 min"; null when not set. */
  lengthLabel: string | null;
  isPreview: boolean;
};

/** The lesson list on a course page. Locked lessons show their title only — no video is ever loaded here. */
export function CourseCurriculum({ lessons }: { lessons: CurriculumLesson[] }) {
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {lessons.map((lesson, index) => {
        const LessonIcon = lesson.isPreview ? PlayCircle : Lock;
        return (
          <li key={lesson.id} className="flex items-start gap-4 p-5">
            <span className="font-display text-2xl leading-none text-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-ink">{lesson.title}</h3>
                {lesson.isPreview && <Badge tone="accent">Free preview</Badge>}
              </div>
              {lesson.description && <p className="mt-1 text-sm leading-relaxed text-muted">{lesson.description}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2 text-sm text-faint">
              {lesson.lengthLabel}
              <LessonIcon size={16} aria-hidden />
              <span className="sr-only">{lesson.isPreview ? "Free to watch" : "Included when you buy the course"}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
