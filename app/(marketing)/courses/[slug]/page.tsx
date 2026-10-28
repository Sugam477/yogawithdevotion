import { ArrowLeft, ArrowRight, Infinity as InfinityIcon, PlayCircle } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseCurriculum } from "@/components/marketing/CourseCurriculum";
import { BuyButton } from "@/components/marketing/BuyButton";
import { PriceTag } from "@/components/marketing/PriceTag";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageLoading } from "@/components/ui/PageLoading";
import { formatCourseLength } from "@/lib/course-display";
import { contactLink, coursesLink } from "@/lib/content/navigation";
import { formatDuration } from "@/lib/duration";
import { isRazorpayCheckoutEnabled } from "@/lib/env";
import { formatProductPriceLabels } from "@/lib/money";
import { getPublishedCourseBySlug, getPublishedCourseSlugs } from "@/lib/queries/courses";
import { DEFAULT_SHARE_IMAGE, baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { getCourseStructuredData, serializeStructuredData } from "@/lib/structured-data";
import { splitIntoParagraphs, summarizeText } from "@/lib/text";
import { courseSlugSchema } from "@/lib/validations/course";

const META_DESCRIPTION_LENGTH = 155;

/** Published courses are rendered at build time; new ones render on first visit, then stay cached. */
export async function generateStaticParams() {
  const courses = await getPublishedCourseSlugs();
  // Cache Components needs at least one entry to validate the route at build time.
  return courses.length > 0 ? courses.map((course) => ({ slug: course.slug })) : [{ slug: "placeholder" }];
}

async function getCourseFromParams(params: Promise<{ slug: string }>) {
  const parsedSlug = courseSlugSchema.safeParse((await params).slug);
  return parsedSlug.success ? getPublishedCourseBySlug(parsedSlug.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const course = await getCourseFromParams(params);
  if (!course) return { title: "Course not found", robots: { index: false } };

  const description = summarizeText(course.description, META_DESCRIPTION_LENGTH);
  const path = `/courses/${course.slug}`;
  const images = course.thumbnailUrl ? [{ url: course.thumbnailUrl }] : [DEFAULT_SHARE_IMAGE];
  return {
    title: course.title,
    description,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title: course.title, description, url: path, images },
    twitter: { ...baseTwitter, title: course.title, description, images },
  };
}

// Reading the URL inside a boundary keeps client navigation instant; prerendered
// slugs still ship as complete static HTML.
export default function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CourseContent params={params} />
    </Suspense>
  );
}

async function CourseContent({ params }: Pick<PageProps<"/courses/[slug]">, "params">) {
  const course = await getCourseFromParams(params);
  if (!course) notFound();

  const totalDurationSeconds = course.lessons.reduce((total, lesson) => total + lesson.durationSeconds, 0);
  const previewLessonCount = course.lessons.filter((lesson) => lesson.isPreview).length;
  const { priceLabel, compareAtLabel } = formatProductPriceLabels(course);

  return (
    <article className="py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(getCourseStructuredData(course, totalDurationSeconds)),
        }}
      />
      <Container>
        <Link
          href={coursesLink.href}
          className="mb-10 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink"
        >
          <ArrowLeft size={16} aria-hidden /> All video courses
        </Link>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <Eyebrow className="mb-4">Video course</Eyebrow>
            <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-5xl">{course.title}</h1>
            <p className="mt-4 text-muted">{formatCourseLength(course.lessons.length, totalDurationSeconds)}</p>

            {course.thumbnailUrl && (
              <div className="relative mt-8 aspect-video overflow-hidden rounded-xl border border-line bg-sand">
                <Image
                  src={course.thumbnailUrl}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted">
              {splitIntoParagraphs(course.description).map((paragraph) => (
                <p key={paragraph} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Card>
              <PriceTag priceLabel={priceLabel} compareAtLabel={compareAtLabel} className="text-2xl" />
              <ul className="mt-4 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <InfinityIcon size={16} className="text-saffron-ink" aria-hidden /> Yours to keep, for life
                </li>
                {previewLessonCount > 0 && (
                  <li className="flex items-center gap-2">
                    <PlayCircle size={16} className="text-saffron-ink" aria-hidden />
                    {previewLessonCount === 1 ? "1 free preview lesson" : `${previewLessonCount} free preview lessons`}
                  </li>
                )}
              </ul>
              {isRazorpayCheckoutEnabled ? (
                <div className="mt-6">
                  <BuyButton productType="course" productId={course.id} label="Buy the course" />
                </div>
              ) : (
                <ButtonLink href={contactLink.href} className="mt-6 w-full sm:w-auto">
                  Enquire to join <ArrowRight size={18} aria-hidden />
                </ButtonLink>
              )}
            </Card>
          </aside>
        </div>

        <section aria-labelledby="curriculum-heading" className="mt-16 max-w-3xl">
          <h2 id="curriculum-heading" className="mb-6 font-display text-3xl text-ink">
            What&apos;s inside
          </h2>
          <CourseCurriculum
            courseSlug={course.slug}
            lessons={course.lessons.map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              description: lesson.description,
              lengthLabel: lesson.durationSeconds > 0 ? formatDuration(lesson.durationSeconds) : null,
              isPreview: lesson.isPreview,
            }))}
          />
        </section>
      </Container>
    </article>
  );
}
