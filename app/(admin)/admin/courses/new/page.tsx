import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { CourseForm } from "@/components/admin/courses/CourseForm";
import { emptyCourseFormValues } from "@/components/admin/courses/course-form-values";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "New course" };

export default async function NewCoursePage() {
  await requireAdminOrRedirect();

  return (
    <>
      <AdminPageHeading
        title="New course"
        description="It starts as a draft. Add lessons, then publish it when it's ready."
      />
      <CourseForm
        courseId={null}
        initialValues={emptyCourseFormValues}
        isUploadEnabled={isMediaUploadEnabled}
      />
    </>
  );
}
