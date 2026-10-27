import { Lock, PlayCircle } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

export type CurriculumLesson = {
  id: string;
  title: string;
  description: string | null;
  /** e.g. "12 min"; null when not set. */
  lengthLabel: string | null;
  isPreview: boolean;
};

type CourseCurriculumProps = {
  courseSlug: string;
  lessons: CurriculumLesson[];
};

/**
 * The lesson list on a course page. Free previews link to the player (which
 * asks visitors to sign in first); locked lessons show their title only.
 */
export function CourseCurriculum({ courseSlug, lessons }: CourseCurriculumProps) {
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
                <h3 className="font-semibold text-ink">
                  {lesson.isPreview ? (
                    <Link
                      href={`/my-practice/courses/${courseSlug}/${lesson.id}`}
                      className="hover:text-saffron-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
                    >
                      {lesson.title}
                    </Link>
                  ) : (
                    lesson.title
                  )}
                </h3>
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
