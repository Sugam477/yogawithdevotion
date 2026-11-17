import { PlayCircle } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { FramedImage } from "@/components/ui/FramedImage";

export type OwnedCourseCardData = {
  title: string;
  thumbnailUrl: string | null;
  thumbnailFraming: string | null;
  completedLessonCount: number;
  lessonCount: number;
  /** Where "continue" goes; null while the course has no lessons. */
  href: string | null;
};

export function OwnedCourseCard({ course }: { course: OwnedCourseCardData }) {
  const percentComplete =
    course.lessonCount === 0 ? 0 : Math.round((course.completedLessonCount / course.lessonCount) * 100);

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden p-0 hover-lift">
      <div className="relative aspect-video overflow-hidden bg-sand">
        {course.thumbnailUrl ? (
          <FramedImage src={course.thumbnailUrl} alt="" sizes="(min-width: 768px) 50vw, 100vw" framing={course.thumbnailFraming} className="hover-zoom" />
        ) : (
          <span className="grid h-full place-items-center text-saffron-ink">
            <PlayCircle size={36} aria-hidden />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-lg font-semibold text-ink">
          {course.href ? (
            <Link
              href={course.href}
              className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
            >
              {course.title}
            </Link>
          ) : (
            course.title
          )}
        </h2>
        <div className="mt-auto pt-5">
          <div
            role="progressbar"
            aria-label={`${course.title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentComplete}
            className="h-1.5 overflow-hidden rounded-full bg-sand"
          >
            <div className="h-full rounded-full bg-green" style={{ width: `${percentComplete}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {course.completedLessonCount} of {course.lessonCount} lessons done
          </p>
        </div>
      </div>
    </Card>
  );
}
