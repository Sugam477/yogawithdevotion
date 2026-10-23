import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { LessonForm } from "@/components/admin/courses/LessonForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getLessonForAdmin } from "@/lib/queries/lessons";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit lesson" };

export default async function EditLessonPage({
  params,
}: PageProps<"/admin/courses/[courseId]/lessons/[lessonId]">) {
  await requireAdminOrRedirect();
  const { courseId, lessonId } = await params;
  const parsedCourseId = recordIdSchema.safeParse(courseId);
  const parsedLessonId = recordIdSchema.safeParse(lessonId);
  if (!parsedCourseId.success || !parsedLessonId.success) notFound();

  const lesson = await getLessonForAdmin(parsedLessonId.data);
  // The lesson must belong to the course in the URL.
  if (!lesson || lesson.courseId !== parsedCourseId.data) notFound();

  return (
    <>
      <Link
        href={`/admin/courses/${lesson.courseId}#lessons`}
        className="mb-6 inline-block text-sm font-semibold text-saffron-ink"
      >
        ← {lesson.course.title}
      </Link>
      <AdminPageHeading title={lesson.title} description="Lesson details. The video is added separately." />
      <LessonForm
        courseId={lesson.courseId}
        lessonId={lesson.id}
        initialValues={{
          title: lesson.title,
          description: lesson.description ?? "",
          durationMinutes: String(Math.round(lesson.durationSeconds / 60)),
          isPreview: lesson.isPreview,
        }}
      />
    </>
  );
}
