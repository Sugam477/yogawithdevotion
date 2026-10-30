import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

/** A lesson loading: the video frame, its title and the lesson list beside it. */
export function LessonLoading() {
  return (
    <Container className="py-8 md:py-12" role="status">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="mt-6 h-8 w-2/3" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-1/2" />
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((lessonIndex) => (
            <Skeleton key={lessonIndex} className="h-14 w-full" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </Container>
  );
}
