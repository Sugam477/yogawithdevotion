import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

/** The /book page loading: photo, heading, the three steps and the session cards. */
export function BookPageLoading() {
  return (
    <Container className="pb-14 pt-6 md:pb-20 md:pt-10" role="status">
      <Skeleton className="h-5 w-20" />
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <Skeleton className="size-28 rounded-full md:size-32" />
        <Skeleton className="mt-8 h-3 w-32" />
        <Skeleton className="mt-5 h-12 w-full max-w-md md:h-14" />
        <Skeleton className="mt-5 h-4 w-full max-w-lg" />
        <Skeleton className="mt-3 h-4 w-3/4 max-w-sm" />
        <Skeleton className="mt-8 h-11 w-52 rounded-full" />
      </div>
      <div className="mx-auto mt-14 grid max-w-4xl gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((stepIndex) => (
          <Skeleton key={stepIndex} className="h-16 rounded-2xl sm:h-24" />
        ))}
      </div>
      <Skeleton className="mt-12 h-96 w-full rounded-[22px]" />
      <span className="sr-only">Loading…</span>
    </Container>
  );
}
