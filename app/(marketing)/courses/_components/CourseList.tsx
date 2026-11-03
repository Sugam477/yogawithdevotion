import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseCard, type CourseCardData } from "@/components/marketing/CourseCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCourseLength } from "@/lib/course-display";
import { getListPagePath } from "@/lib/list-pages";
import { formatProductPriceLabels } from "@/lib/money";
import { getPublishedCourses, type PublicCourseSummary } from "@/lib/queries/courses";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { summarizeText } from "@/lib/text";

export const COURSES_LIST_PATH = "/courses";
const PAGE_TITLE = "Video courses";
const PAGE_DESCRIPTION =
  "Yoga, Pilates and breathwork video courses — buy once, keep for life, and practise at your own pace.";
const CARD_SUMMARY_LENGTH = 140;

/** Each page of the list is its own canonical address, so Google can reach every course. */
export function getCourseListMetadata(pageNumber: number): Metadata {
  const title = pageNumber === 1 ? PAGE_TITLE : `${PAGE_TITLE} — page ${pageNumber}`;
  const path = getListPagePath(COURSES_LIST_PATH, pageNumber);
  return {
    title,
    description: PAGE_DESCRIPTION,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title, description: PAGE_DESCRIPTION, url: path },
    twitter: { ...baseTwitter, title, description: PAGE_DESCRIPTION },
  };
}

function toCardData(course: PublicCourseSummary): CourseCardData {
  return {
    slug: course.slug,
    title: course.title,
    summary: summarizeText(course.description, CARD_SUMMARY_LENGTH),
    lengthLabel: formatCourseLength(course.lessonCount, course.totalDurationSeconds),
    ...formatProductPriceLabels(course),
    thumbnailUrl: course.thumbnailUrl,
    thumbnailFraming: course.thumbnailFraming,
  };
}

/** One page of the course library: /courses, or /courses/page/2 and on. */
export async function CourseList({ pageNumber }: { pageNumber: number }) {
  const { courses, pageCount } = await getPublishedCourses(pageNumber);
  if (pageNumber > pageCount) notFound();

  return (
    <section className="pb-16 pt-6 md:pb-24 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" className="mb-8" />
        <SectionHeading
          headingLevel="h1"
          eyebrow="Video courses"
          title={
            <>
              Buy once, practise <em className="italic">for life</em>
            </>
          }
          description="Guided courses you keep forever. Watch on any device, at your own pace."
        />

        {courses.length === 0 ? (
          <p className="mt-14 rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            The first courses are being recorded. Check back soon.
          </p>
        ) : (
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <li key={course.id}>
                <CourseCard course={toCardData(course)} />
              </li>
            ))}
          </ul>
        )}

        <PaginationNav label="Course pages" listPath={COURSES_LIST_PATH} pageNumber={pageNumber} pageCount={pageCount} />
      </Container>
    </section>
  );
}
