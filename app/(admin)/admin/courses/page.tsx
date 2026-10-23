import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { ActionButton } from "@/components/admin/ActionButton";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { moveCourseAction } from "@/lib/course-actions";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { formatInr, formatUsd } from "@/lib/money";
import { getCoursesForAdmin } from "@/lib/queries/courses";

export const metadata: Metadata = { title: "Courses" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

export default async function AdminCoursesPage({ searchParams }: PageProps<"/admin/courses">) {
  await requireAdminOrRedirect();
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const { courses, totalCourseCount, pageCount } = await getCoursesForAdmin(pageNumber);

  return (
    <>
      <AdminPageHeading
        title="Courses"
        description="Video courses students buy once and keep. Drafts are only visible here."
      />
      <ButtonLink href="/admin/courses/new" className="mb-8">
        <Plus size={18} aria-hidden /> New course
      </ButtonLink>

      {totalCourseCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          No courses yet. Create the first one when its lessons are ready to record.
        </p>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {courses.map((course, index) => (
            <li
              key={course.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="text-lg font-semibold text-ink hover:text-saffron-ink"
                  >
                    {course.title}
                  </Link>
                  <Badge tone={course.status === "PUBLISHED" ? "success" : "neutral"}>
                    {course.status === "PUBLISHED" ? "Published" : "Draft"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatInr(course.priceInPaise)} · {formatUsd(course.priceInCents)} ·{" "}
                  {course._count.lessons} {course._count.lessons === 1 ? "lesson" : "lessons"}
                </p>
              </div>
              <div className="flex gap-2">
                <ActionButton
                  action={moveCourseAction.bind(null, course.id, "up")}
                  ariaLabel={`Move ${course.title} up`}
                  className={index === 0 && pageNumber === 1 ? "invisible" : undefined}
                >
                  <ChevronUp size={18} aria-hidden />
                </ActionButton>
                <ActionButton
                  action={moveCourseAction.bind(null, course.id, "down")}
                  ariaLabel={`Move ${course.title} down`}
                  className={
                    index === courses.length - 1 && pageNumber === pageCount ? "invisible" : undefined
                  }
                >
                  <ChevronDown size={18} aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      {pageCount > 1 && (
        <nav aria-label="Course pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={`/admin/courses?page=${pageNumber - 1}`} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={`/admin/courses?page=${pageNumber + 1}`} className="font-semibold text-saffron-ink">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
