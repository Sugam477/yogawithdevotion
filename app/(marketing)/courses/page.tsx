import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { CourseCard, type CourseCardData } from "@/components/marketing/CourseCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCourseLength } from "@/lib/course-display";
import { formatProductPriceLabels } from "@/lib/money";
import { getPublishedCourses, type PublicCourseSummary } from "@/lib/queries/courses";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { summarizeText } from "@/lib/text";

const PAGE_TITLE = "Video courses";
const PAGE_DESCRIPTION =
  "Yoga, Pilates and breathwork video courses — buy once, keep for life, and practise at your own pace.";
const CARD_SUMMARY_LENGTH = 140;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/courses" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/courses" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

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

export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const { courses, pageCount } = await getPublishedCourses(pageNumber);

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

        {pageCount > 1 && (
          <nav aria-label="Course pages" className="mt-10 flex items-center justify-between text-sm">
            {pageNumber > 1 ? (
              <Link href={`/courses?page=${pageNumber - 1}`} className="min-h-11 py-3 font-semibold text-saffron-ink">
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted">
              Page {pageNumber} of {pageCount}
            </span>
            {pageNumber < pageCount ? (
              <Link href={`/courses?page=${pageNumber + 1}`} className="min-h-11 py-3 font-semibold text-saffron-ink">
                Next →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </Container>
    </section>
  );
}
