import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Fallback while a page loads: the rough shape of a page — back link, heading,
 * introduction and a row of cards — shimmering, so the wait feels shorter than a blank screen.
 */
export function PageLoading() {
  return (
    <Container className="pb-16 pt-6 md:pb-24 md:pt-10" role="status">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="mt-10 h-3 w-28" />
      <Skeleton className="mt-5 h-10 w-full max-w-xl md:h-14" />
      <Skeleton className="mt-3 h-10 w-2/3 max-w-md md:h-14" />
      <div className="mt-8 max-w-2xl space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((cardIndex) => (
          <div
            key={cardIndex}
            // Only the first card on phones: the rest would sit below the fold anyway.
            className={cardIndex === 0 ? "rounded-xl border border-line p-0" : "hidden rounded-xl border border-line p-0 sm:block"}
          >
            <Skeleton className="aspect-video w-full rounded-b-none rounded-t-xl" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </Container>
  );
}
