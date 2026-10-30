import { Skeleton } from "@/components/ui/Skeleton";

/** Fallback for admin pages, inside the admin layout so the sidebar stays put: heading, tiles and a list. */
export function AdminPageLoading() {
  return (
    <div role="status">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="mt-4 h-10 w-64 max-w-full md:h-12" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full" />
      <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((tileIndex) => (
          <div key={tileIndex} className="rounded-xl border border-line p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="mt-8 divide-y divide-line rounded-xl border border-line">
        {[0, 1, 2, 3, 4].map((rowIndex) => (
          <div key={rowIndex} className="flex items-center justify-between gap-4 p-5">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
