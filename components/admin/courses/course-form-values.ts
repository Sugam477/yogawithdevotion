import type { CourseFormValues } from "@/components/admin/courses/CourseForm";
import { formatMinorUnitsForInput } from "@/lib/money";

type StoredCourse = {
  title: string;
  slug: string;
  description: string;
  priceInPaise: number;
  priceInCents: number;
  compareAtInPaise: number | null;
  compareAtInCents: number | null;
  thumbnailUrl: string | null;
  thumbnailFraming: string | null;
};

export const emptyCourseFormValues: CourseFormValues = {
  title: "",
  slug: "",
  description: "",
  priceInr: "",
  priceUsd: "",
  compareAtInr: "",
  compareAtUsd: "",
  thumbnailUrl: "",
  thumbnailFraming: "",
};

/** Stored paise and cents back into the "1499.50" the admin edits. */
export function toCourseFormValues(course: StoredCourse): CourseFormValues {
  return {
    title: course.title,
    slug: course.slug,
    description: course.description,
    priceInr: formatMinorUnitsForInput(course.priceInPaise),
    priceUsd: formatMinorUnitsForInput(course.priceInCents),
    compareAtInr:
      course.compareAtInPaise === null ? "" : formatMinorUnitsForInput(course.compareAtInPaise),
    compareAtUsd:
      course.compareAtInCents === null ? "" : formatMinorUnitsForInput(course.compareAtInCents),
    thumbnailUrl: course.thumbnailUrl ?? "",
    thumbnailFraming: course.thumbnailFraming ?? "",
  };
}
