import { ArrowRight, CalendarClock, CalendarPlus, Download, FileText, PlayCircle, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OwnedCourseCard } from "@/components/student/OwnedCourseCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { coursesLink } from "@/lib/content/navigation";
import { formatDateTime } from "@/lib/dates";
import {
  ADMIN_HOME_PATH,
  canWatchLesson,
  isAdmin,
  requireSignedInUserOrRedirect,
} from "@/lib/entitlements";
import { getLastOpenedLesson } from "@/lib/queries/progress";
import { getOwnedCoursesWithProgress, getOwnedPdfPrograms } from "@/lib/queries/purchases";
import { getSessionBookingsForStudent } from "@/lib/queries/session-bookings";

const ACCOUNT_PATH = "/my-practice/account";

export const metadata: Metadata = {
  title: "My practice",
};

/** The student's home. Reading their purchases is request-time work: its own boundary keeps navigation here instant. */
export default function MyPracticePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <MyPracticeContent />
    </Suspense>
  );
}

async function MyPracticeContent() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const user = await requireSignedInUserOrRedirect();
  const [ownedCourses, ownedPdfPrograms, lastOpened, sessionBookings] = await Promise.all([
    getOwnedCoursesWithProgress(user.id),
    getOwnedPdfPrograms(user.id),
    getLastOpenedLesson(user.id),
    getSessionBookingsForStudent(user.id),
  ]);
  // A refund takes a course away, so "continue" only offers a lesson they may still open.
  const resumeLesson =
    lastOpened && (await canWatchLesson(lastOpened.lesson.id)).isAllowed ? lastOpened.lesson : null;

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow className="mb-3">My practice</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">
        Welcome{user.name ? `, ${user.name}` : ""}
      </h1>

      {resumeLesson && (
        <Link
          href={`/my-practice/courses/${resumeLesson.course.slug}/${resumeLesson.id}`}
          className="group mt-10 flex max-w-xl items-center gap-4 rounded-xl border border-line bg-surface p-5 hover-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
            <PlayCircle size={22} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-faint">Continue where you left off</span>
            <span className="block truncate font-semibold text-ink">{resumeLesson.title}</span>
            <span className="block truncate text-sm text-muted">{resumeLesson.course.title}</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-saffron-ink transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}

      {sessionBookings.length > 0 && (
        <section aria-labelledby="my-sessions-heading" className="mt-12">
          <h2 id="my-sessions-heading" className="mb-6 text-xl font-semibold text-ink">
            My sessions
          </h2>
          <ul className="max-w-xl divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {sessionBookings.map((sessionBooking) => {
              const scheduledStartsAt = sessionBooking.status === "SCHEDULED" ? sessionBooking.startsAt : null;
              return (
                <li key={sessionBooking.id}>
                  <Link
                    href={`/my-practice/sessions/${sessionBooking.id}`}
                    className="flex items-center gap-4 p-5 transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-saffron"
                  >
                    {scheduledStartsAt ? (
                      <CalendarClock size={20} className="shrink-0 text-saffron-ink" aria-hidden />
                    ) : (
                      <CalendarPlus size={20} className="shrink-0 text-saffron-ink" aria-hidden />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{sessionBooking.sessionType.title}</span>
                      <span className="block text-sm text-muted">
                        {sessionBooking.status === "REFUNDED"
                          ? "Refunded"
                          : scheduledStartsAt
                            ? formatDateTime(scheduledStartsAt)
                            : "Paid — choose your time"}
                      </span>
                    </span>
                    <ArrowRight size={18} className="shrink-0 text-saffron-ink" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="my-courses-heading" className="mt-12">
        <h2 id="my-courses-heading" className="mb-6 text-xl font-semibold text-ink">
          My courses
        </h2>
        {ownedCourses.length === 0 ? (
          <Card className="max-w-xl">
            <h3 className="text-lg font-bold text-ink">No courses yet</h3>
            <p className="mt-2 text-muted">
              Courses you join will appear here, with your progress through each one.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={coursesLink.href}>Browse video courses</ButtonLink>
              {isAdmin(user) && (
                <ButtonLink href={ADMIN_HOME_PATH} variant="outline">
                  Go to admin
                </ButtonLink>
              )}
            </div>
          </Card>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {ownedCourses.map((course) => (
              <li key={course.id}>
                <OwnedCourseCard
                  course={{
                    title: course.title,
                    thumbnailUrl: course.thumbnailUrl,
                    thumbnailFraming: course.thumbnailFraming,
                    completedLessonCount: course.completedLessonCount,
                    lessonCount: course.lessonCount,
                    href: course.firstLessonId ? `/my-practice/courses/${course.slug}/${course.firstLessonId}` : null,
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {ownedPdfPrograms.length > 0 && (
        <section aria-labelledby="my-downloads-heading" className="mt-12">
          <h2 id="my-downloads-heading" className="mb-6 text-xl font-semibold text-ink">
            My PDF programs
          </h2>
          <ul className="max-w-xl divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {ownedPdfPrograms.map((pdfProgram) => (
              <li key={pdfProgram.id} className="flex items-center gap-4 p-5">
                <FileText size={20} className="shrink-0 text-saffron-ink" aria-hidden />
                <span className="min-w-0 flex-1 font-semibold text-ink">{pdfProgram.title}</span>
                {/* A plain link: the route checks ownership, then redirects to a five-minute signed URL. */}
                <a
                  href={`/api/pdf-programs/${pdfProgram.id}/download`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-saffron-ink hover:underline"
                >
                  <Download size={16} aria-hidden /> Download
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href={ACCOUNT_PATH}
        className="mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:underline"
      >
        <UserRound size={18} aria-hidden /> Your details and password
      </Link>
    </Container>
  );
}
