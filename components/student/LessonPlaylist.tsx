import { CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";
import Link from "next/link";
import { joinClassNames } from "@/lib/class-names";

export type PlaylistLesson = {
  id: string;
  title: string;
  lengthLabel: string | null;
  isUnlocked: boolean;
  isCompleted: boolean;
};

type LessonPlaylistProps = {
  courseSlug: string;
  lessons: PlaylistLesson[];
  currentLessonId: string;
};

function getStatusIcon(lesson: PlaylistLesson, isCurrent: boolean) {
  if (!lesson.isUnlocked) return { Icon: Lock, label: "Locked" };
  if (lesson.isCompleted) return { Icon: CheckCircle2, label: "Completed" };
  if (isCurrent) return { Icon: PlayCircle, label: "Playing" };
  return { Icon: Circle, label: "Not started" };
}

/** The course's lessons beside the player: completed, playing, locked. */
export function LessonPlaylist({ courseSlug, lessons, currentLessonId }: LessonPlaylistProps) {
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {lessons.map((lesson, index) => {
        const isCurrent = lesson.id === currentLessonId;
        const { Icon, label } = getStatusIcon(lesson, isCurrent);
        const content = (
          <>
            <Icon
              size={18}
              className={joinClassNames(
                "mt-0.5 shrink-0",
                lesson.isCompleted ? "text-green-ink" : isCurrent ? "text-saffron-ink" : "text-faint",
              )}
              aria-hidden
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">
                {index + 1}. {lesson.title}
              </span>
              <span className="block text-xs text-faint">
                <span className="sr-only">{label}. </span>
                {lesson.lengthLabel}
              </span>
            </span>
          </>
        );

        return (
          <li key={lesson.id}>
            {lesson.isUnlocked ? (
              <Link
                href={`/my-practice/courses/${courseSlug}/${lesson.id}`}
                aria-current={isCurrent ? "page" : undefined}
                className={joinClassNames(
                  "flex min-h-14 items-start gap-3 px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-saffron",
                  isCurrent ? "bg-saffron-soft" : "hover:bg-sand",
                )}
              >
                {content}
              </Link>
            ) : (
              <div className="flex min-h-14 items-start gap-3 px-4 py-3 opacity-70">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
