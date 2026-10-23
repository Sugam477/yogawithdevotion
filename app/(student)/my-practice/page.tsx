import { ArrowRight, PlayCircle, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OwnedCourseCard } from "@/components/student/OwnedCourseCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { coursesLink } from "@/lib/content/navigation";
import {
  ADMIN_HOME_PATH,
  isAdmin,
  requireSignedInUserOrRedirect,
} from "@/lib/entitlements";
import { getLastOpenedLesson } from "@/lib/queries/progress";
import { getOwnedCoursesWithProgress } from "@/lib/queries/purchases";

const ACCOUNT_PATH = "/my-practice/account";

export const metadata: Metadata = {
  title: "My practice",
};

export default async function MyPracticePage() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const user = await requireSignedInUserOrRedirect();
  const [ownedCourses, lastOpened] = await Promise.all([
    getOwnedCoursesWithProgress(user.id),
    getLastOpenedLesson(user.id),
  ]);

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow className="mb-3">My practice</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">
        Welcome{user.name ? `, ${user.name}` : ""}
      </h1>

      {lastOpened && (
        <Link
          href={`/my-practice/courses/${lastOpened.lesson.course.slug}/${lastOpened.lesson.id}`}
          className="group mt-10 flex max-w-xl items-center gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-saffron-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
            <PlayCircle size={22} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-faint">Continue where you left off</span>
            <span className="block truncate font-semibold text-ink">{lastOpened.lesson.title}</span>
            <span className="block truncate text-sm text-muted">{lastOpened.lesson.course.title}</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-saffron-ink transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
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

      <Link
        href={ACCOUNT_PATH}
        className="mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:underline"
      >
        <UserRound size={18} aria-hidden /> Your details and password
      </Link>
    </Container>
  );
}
