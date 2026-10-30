import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

/** A course or PDF program page loading: back link, description on the left, price card on the right. */
export function ProductDetailLoading() {
  return (
    <Container className="py-16 md:py-24" role="status">
      <Skeleton className="mb-10 h-5 w-40" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-5 h-10 w-full max-w-lg md:h-14" />
          <Skeleton className="mt-6 aspect-video w-full rounded-xl" />
          <div className="mt-8 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className="h-fit rounded-xl border border-line p-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-5 h-4 w-48" />
          <Skeleton className="mt-3 h-4 w-40" />
          <Skeleton className="mt-6 h-12 w-full rounded-full" />
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </Container>
  );
}
