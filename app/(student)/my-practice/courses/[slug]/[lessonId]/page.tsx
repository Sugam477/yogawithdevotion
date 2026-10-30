import { ArrowLeft, ArrowRight, Clapperboard, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPlaylist } from "@/components/student/LessonPlaylist";
import { MarkCompleteButton } from "@/components/student/MarkCompleteButton";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { LessonLoading } from "@/components/ui/loading/LessonLoading";
import { formatDuration } from "@/lib/duration";
import {
  STUDENT_HOME_PATH,
  canWatchLesson,
  canWatchWholeCourse,
  requireSignedInUserOrRedirect,
} from "@/lib/entitlements";
import { getPublishedCourseBySlug } from "@/lib/queries/courses";
import { getLessonForPlayer } from "@/lib/queries/lessons";
import { getCompletedLessonIds, recordLessonOpened } from "@/lib/queries/progress";
import { courseSlugSchema, recordIdSchema } from "@/lib/validations/course";
import { createSignedVideoEmbedUrl } from "@/lib/video";

export const metadata: Metadata = { title: "Lesson" };

// Reading the session is request-time work: its own boundary keeps navigation here instant.
export default function LessonPage({ params }: PageProps<"/my-practice/courses/[slug]/[lessonId]">) {
  return (
    <Suspense fallback={<LessonLoading />}>
      <LessonContent params={params} />
    </Suspense>
  );
}

async function LessonContent({ params }: Pick<PageProps<"/my-practice/courses/[slug]/[lessonId]">, "params">) {
  const user = await requireSignedInUserOrRedirect();
  const { slug, lessonId } = await params;
  const parsedSlug = courseSlugSchema.safeParse(slug);
  const parsedLessonId = recordIdSchema.safeParse(lessonId);
  if (!parsedSlug.success || !parsedLessonId.success) notFound();

  const course = await getPublishedCourseBySlug(parsedSlug.data);
  // The lesson must belong to the course in the URL, or links could be mixed and matched.
  const lessonIndex = course?.lessons.findIndex((lesson) => lesson.id === parsedLessonId.data) ?? -1;
  if (!course || lessonIndex === -1) notFound();

  const [access, hasWholeCourse, completedLessonIds] = await Promise.all([
    canWatchLesson(parsedLessonId.data),
    canWatchWholeCourse(course.id),
    getCompletedLessonIds(user.id, course.id),
  ]);

  if (!access.isAllowed) {
    return (
      <Container className="py-12 md:py-16">
        <Card className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
            <Lock size={22} aria-hidden />
          </span>
          <h1 className="font-display text-3xl text-ink">This lesson is part of the course</h1>
          <p className="text-muted">Join “{course.title}” to watch every lesson, for life.</p>
          <ButtonLink href={`/courses/${course.slug}`}>See the course</ButtonLink>
        </Card>
      </Container>
    );
  }

  // Only now, after the check, is the video ID read and a short-lived URL signed.
  const [lesson] = await Promise.all([
    getLessonForPlayer(access.lesson.id),
    recordLessonOpened(user.id, access.lesson.id),
  ]);
  if (!lesson) notFound();
  const embedUrl = lesson.videoId ? createSignedVideoEmbedUrl(lesson.videoId) : null;

  const isCompleted = completedLessonIds.has(lesson.id);
  const nextLesson = course.lessons[lessonIndex + 1];
  const isNextLessonUnlocked = nextLesson && (hasWholeCourse || nextLesson.isPreview);

  return (
    <Container className="py-8 md:py-12">
      <Link
        href={hasWholeCourse ? STUDENT_HOME_PATH : `/courses/${course.slug}`}
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-saffron-ink"
      >
        <ArrowLeft size={16} aria-hidden /> {hasWholeCourse ? "My practice" : course.title}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-xl bg-cinema">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={lesson.title}
                loading="lazy"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                // Bunny's player must not learn which page embedded it, or pass the URL on.
                referrerPolicy="strict-origin"
                className="absolute inset-0 size-full border-0"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-6 text-center text-on-cinema-2">
                <div className="flex flex-col items-center gap-3">
                  <Clapperboard size={32} aria-hidden />
                  <p>The video for this lesson is coming soon.</p>
                </div>
              </div>
            )}
          </div>

          <Eyebrow className="mb-2 mt-8">
            {course.title} · Lesson {lessonIndex + 1} of {course.lessons.length}
          </Eyebrow>
          <h1 className="font-display text-3xl leading-tight text-ink md:text-4xl">{lesson.title}</h1>
          {lesson.durationSeconds > 0 && <p className="mt-2 text-sm text-faint">{formatDuration(lesson.durationSeconds)}</p>}
          {lesson.description && <p className="mt-5 max-w-prose leading-relaxed text-muted">{lesson.description}</p>}

          <div className="mt-8 flex flex-wrap items-start gap-3">
            <MarkCompleteButton lessonId={lesson.id} isCompleted={isCompleted} />
            {isNextLessonUnlocked && (
              <ButtonLink href={`/my-practice/courses/${course.slug}/${nextLesson.id}`} variant="outline" className="px-4 py-2.5 text-sm">
                Next lesson <ArrowRight size={16} aria-hidden />
              </ButtonLink>
            )}
          </div>
        </div>

        <aside aria-label="Lessons in this course">
          <h2 className="mb-4 text-lg font-semibold text-ink">
            {completedLessonIds.size} of {course.lessons.length} done
          </h2>
          <LessonPlaylist
            courseSlug={course.slug}
            currentLessonId={lesson.id}
            lessons={course.lessons.map((playlistLesson) => ({
              id: playlistLesson.id,
              title: playlistLesson.title,
              lengthLabel: playlistLesson.durationSeconds > 0 ? formatDuration(playlistLesson.durationSeconds) : null,
              isUnlocked: hasWholeCourse || playlistLesson.isPreview,
              isCompleted: completedLessonIds.has(playlistLesson.id),
            }))}
          />
        </aside>
      </div>
    </Container>
  );
}
