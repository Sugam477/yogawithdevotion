import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { LessonForm } from "@/components/admin/courses/LessonForm";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getCourseForAdmin } from "@/lib/queries/courses";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "New lesson" };

export default async function NewLessonPage({
  params,
}: PageProps<"/admin/courses/[courseId]/lessons/new">) {
  await requireAdminOrRedirect();
  const parsedCourseId = recordIdSchema.safeParse((await params).courseId);
  if (!parsedCourseId.success) notFound();
  const course = await getCourseForAdmin(parsedCourseId.data);
  if (!course) notFound();

  return (
    <>
      <Link
        href={`/admin/courses/${course.id}#lessons`}
        className="mb-6 inline-block text-sm font-semibold text-saffron-ink"
      >
        ← {course.title}
      </Link>
      <AdminPageHeading
        title="New lesson"
        description="It's added to the end of the course. You can reorder lessons afterwards."
      />
      <LessonForm
        courseId={course.id}
        lessonId={null}
        initialValues={{ title: "", description: "", durationMinutes: "0", isPreview: false }}
      />
    </>
  );
}
