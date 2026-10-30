import { Skeleton } from "@/components/ui/Skeleton";

/** An admin editor loading: heading, a column of fields and the save bar. */
export function AdminFormLoading() {
  return (
    <div role="status">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="mt-4 h-10 w-64 max-w-full md:h-12" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full" />
      <div className="mt-10 space-y-7">
        {[0, 1, 2, 3].map((fieldIndex) => (
          <div key={fieldIndex}>
            <Skeleton className="h-4 w-32" />
            <Skeleton className={fieldIndex === 2 ? "mt-3 h-28 w-full" : "mt-3 h-12 w-full"} />
          </div>
        ))}
      </div>
      <Skeleton className="mt-10 h-16 w-full rounded-xl" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
