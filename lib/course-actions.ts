"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/entitlements";
import {
  COURSES_CACHE_TAG,
  countCoursePurchases,
  createCourse,
  deleteCourse,
  getCourseForAdmin,
  hasCourseWithSlug,
  moveCourse,
  setCourseStatus,
  updateCourse,
} from "@/lib/queries/courses";
import {
  createLesson,
  deleteLesson,
  getLessonForAdmin,
  moveLesson,
  updateLesson,
} from "@/lib/queries/lessons";
import {
  courseFormSchema,
  lessonFormSchema,
  moveDirectionSchema,
  recordIdSchema,
} from "@/lib/validations/course";

/*
 * Every action here is a public endpoint, and bound ids arrive from the
 * browser, so each one authorises and validates before touching anything:
 * authorise → validate → act → expire caches (CONVENTIONS.md §3).
 */

export type AdminFormState = {
  status?: "saved";
  errorMessage?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  // Echoed back so a failed submit does not clear what the admin typed.
  submittedValues?: Record<string, string>;
};

export type ActionResult = { errorMessage?: string };

const COURSE_FIELD_NAMES = [
  "title",
  "slug",
  "description",
  "priceInr",
  "priceUsd",
  "compareAtInr",
  "compareAtUsd",
  "thumbnailUrl",
] as const;

const LESSON_FIELD_NAMES = ["title", "description", "durationMinutes"] as const;

function readTextFields(formData: FormData, fieldNames: readonly string[]) {
  return Object.fromEntries(
    fieldNames.map((fieldName) => [fieldName, String(formData.get(fieldName) ?? "")]),
  );
}

function expireCourseCaches() {
  updateTag(COURSES_CACHE_TAG);
  refresh();
}

const INVALID_FORM_MESSAGE = "Some fields need attention before this can be saved.";

export async function saveCourseAction(
  courseId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const existingCourseId = courseId === null ? null : recordIdSchema.parse(courseId);

  const submittedValues = readTextFields(formData, COURSE_FIELD_NAMES);
  const parsedCourse = courseFormSchema.safeParse(submittedValues);
  if (!parsedCourse.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedCourse.error).fieldErrors,
      submittedValues,
    };
  }

  if (await hasCourseWithSlug(parsedCourse.data.slug, existingCourseId ?? undefined)) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { slug: ["Another course already uses this web address name."] },
      submittedValues,
    };
  }

  if (existingCourseId === null) {
    const createdCourse = await createCourse(parsedCourse.data);
    updateTag(COURSES_CACHE_TAG);
    redirect(`/admin/courses/${createdCourse.id}`);
  }

  await updateCourse(existingCourseId, parsedCourse.data);
  expireCourseCaches();
  return { status: "saved", submittedValues };
}

export async function setCoursePublishedAction(
  courseId: string,
  shouldPublish: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const course = await getCourseForAdmin(recordIdSchema.parse(courseId));
  if (!course) return { errorMessage: "That course no longer exists." };

  if (shouldPublish && course.lessons.length === 0) {
    return { errorMessage: "Add at least one lesson before publishing." };
  }

  await setCourseStatus(course.id, shouldPublish ? "PUBLISHED" : "DRAFT");
  expireCourseCaches();
  return {};
}

export async function moveCourseAction(
  courseId: string,
  direction: string,
): Promise<ActionResult> {
  await requireAdmin();
  await moveCourse(recordIdSchema.parse(courseId), moveDirectionSchema.parse(direction));
  expireCourseCaches();
  return {};
}

export async function deleteCourseAction(
  courseId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const validCourseId = recordIdSchema.parse(courseId);

  // Purchases are financial records; a bought course is unpublished, never deleted.
  if ((await countCoursePurchases(validCourseId)) > 0) {
    return { errorMessage: "Students have bought this course, so it can't be deleted. Unpublish it instead." };
  }

  await deleteCourse(validCourseId);
  updateTag(COURSES_CACHE_TAG);
  redirect("/admin/courses");
}

/** The lesson, but only if it really belongs to the course in the URL. */
async function getLessonInCourse(courseId: string, lessonId: string) {
  const lesson = await getLessonForAdmin(recordIdSchema.parse(lessonId));
  return lesson && lesson.courseId === recordIdSchema.parse(courseId) ? lesson : null;
}

export async function saveLessonAction(
  courseId: string,
  lessonId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const course = await getCourseForAdmin(recordIdSchema.parse(courseId));
  if (!course) return { errorMessage: "That course no longer exists." };
  if (lessonId !== null && !(await getLessonInCourse(course.id, lessonId))) {
    return { errorMessage: "That lesson no longer exists." };
  }

  const submittedValues = {
    ...readTextFields(formData, LESSON_FIELD_NAMES),
    isPreview: formData.get("isPreview") === "on" ? "on" : "",
  };
  const parsedLesson = lessonFormSchema.safeParse({
    ...submittedValues,
    isPreview: submittedValues.isPreview || undefined,
  });
  if (!parsedLesson.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedLesson.error).fieldErrors,
      submittedValues,
    };
  }

  if (lessonId === null) {
    await createLesson(course.id, parsedLesson.data);
    updateTag(COURSES_CACHE_TAG);
    redirect(`/admin/courses/${course.id}#lessons`);
  }

  await updateLesson(lessonId, parsedLesson.data);
  expireCourseCaches();
  return { status: "saved", submittedValues };
}

export async function moveLessonAction(
  courseId: string,
  lessonId: string,
  direction: string,
): Promise<ActionResult> {
  await requireAdmin();
  const lesson = await getLessonInCourse(courseId, lessonId);
  if (!lesson) return { errorMessage: "That lesson no longer exists." };

  await moveLesson(lesson.id, moveDirectionSchema.parse(direction));
  expireCourseCaches();
  return {};
}

export async function deleteLessonAction(
  courseId: string,
  lessonId: string,
): Promise<ActionResult> {
  await requireAdmin();
  const lesson = await getLessonInCourse(courseId, lessonId);
  if (!lesson) return { errorMessage: "That lesson no longer exists." };

  const course = await getCourseForAdmin(lesson.courseId);
  // A published course must keep at least one lesson.
  if (course?.status === "PUBLISHED" && course.lessons.length === 1) {
    return { errorMessage: "A published course needs at least one lesson. Unpublish it first." };
  }

  await deleteLesson(lesson.id);
  expireCourseCaches();
  return {};
}
