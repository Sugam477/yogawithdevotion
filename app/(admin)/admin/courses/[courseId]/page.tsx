import { ChevronDown, ChevronUp, Plus, Trash } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/ActionButton";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { CourseForm } from "@/components/admin/courses/CourseForm";
import { toCourseFormValues } from "@/components/admin/courses/course-form-values";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import {
  deleteCourseAction,
  deleteLessonAction,
  moveLessonAction,
  setCoursePublishedAction,
} from "@/lib/course-actions";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getCourseForAdmin } from "@/lib/queries/courses";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit course" };

function formatLessonLength(durationSeconds: number): string {
  const minutes = Math.round(durationSeconds / 60);
  return minutes === 0 ? "Length not set" : `${minutes} min`;
}

export default async function EditCoursePage({ params }: PageProps<"/admin/courses/[courseId]">) {
  await requireAdminOrRedirect();
  const parsedCourseId = recordIdSchema.safeParse((await params).courseId);
  if (!parsedCourseId.success) notFound();
  const course = await getCourseForAdmin(parsedCourseId.data);
  if (!course) notFound();

  const isPublished = course.status === "PUBLISHED";

  return (
    <>
      <Link href="/admin/courses" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All courses
      </Link>
      <AdminPageHeading
        title={course.title}
        description={
          isPublished
            ? "Published — students can see and buy this course."
            : "Draft — only you can see this course."
        }
      />

      <div className="mb-12 flex flex-wrap items-start gap-3">
        <Badge tone={isPublished ? "success" : "neutral"} className="mt-3">
          {isPublished ? "Published" : "Draft"}
        </Badge>
        <ActionButton
          action={setCoursePublishedAction.bind(null, course.id, !isPublished)}
          variant={isPublished ? "outline" : "secondary"}
        >
          {isPublished ? "Unpublish" : "Publish"}
        </ActionButton>
      </div>

      <section aria-labelledby="course-details-heading" className="mb-16">
        <h2 id="course-details-heading" className="mb-6 text-xl font-semibold text-ink">
          Details
        </h2>
        <CourseForm
          courseId={course.id}
          initialValues={toCourseFormValues(course)}
          isUploadEnabled={isMediaUploadEnabled}
        />
      </section>

      <section id="lessons" aria-labelledby="lessons-heading" className="mb-16 scroll-mt-28">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 id="lessons-heading" className="text-xl font-semibold text-ink">
            Lessons
          </h2>
          <ButtonLink href={`/admin/courses/${course.id}/lessons/new`} variant="outline">
            <Plus size={18} aria-hidden /> Add lesson
          </ButtonLink>
        </div>

        {course.lessons.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            No lessons yet. A course needs at least one before it can be published.
          </p>
        ) : (
          <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {course.lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="font-display text-2xl leading-none text-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/courses/${course.id}/lessons/${lesson.id}`}
                        className="font-semibold text-ink hover:text-saffron-ink"
                      >
                        {lesson.title}
                      </Link>
                      {lesson.isPreview && <Badge tone="accent">Free preview</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatLessonLength(lesson.durationSeconds)} ·{" "}
                      {lesson.videoId ? "Video attached" : "No video yet"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <ActionButton
                    action={moveLessonAction.bind(null, course.id, lesson.id, "up")}
                    ariaLabel={`Move ${lesson.title} up`}
                    className={index === 0 ? "invisible" : undefined}
                  >
                    <ChevronUp size={18} aria-hidden />
                  </ActionButton>
                  <ActionButton
                    action={moveLessonAction.bind(null, course.id, lesson.id, "down")}
                    ariaLabel={`Move ${lesson.title} down`}
                    className={index === course.lessons.length - 1 ? "invisible" : undefined}
                  >
                    <ChevronDown size={18} aria-hidden />
                  </ActionButton>
                  <ActionButton
                    action={deleteLessonAction.bind(null, course.id, lesson.id)}
                    ariaLabel={`Delete ${lesson.title}`}
                    confirmMessage={`Delete the lesson “${lesson.title}”? Students' progress on it is deleted too.`}
                  >
                    <Trash size={18} aria-hidden />
                  </ActionButton>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section
        aria-labelledby="danger-heading"
        className="rounded-xl border border-danger/40 p-6"
      >
        <h2 id="danger-heading" className="text-lg font-semibold text-ink">
          Delete this course
        </h2>
        <p className="mb-5 mt-2 max-w-prose text-sm text-muted">
          Removes the course and all its lessons for good. Not possible once anyone has bought it —
          unpublish it instead.
        </p>
        <ActionButton
          action={deleteCourseAction.bind(null, course.id)}
          confirmMessage={`Delete “${course.title}” and all its lessons? This can't be undone.`}
        >
          Delete course
        </ActionButton>
      </section>
    </>
  );
}
