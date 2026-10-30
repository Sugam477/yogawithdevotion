import { joinClassNames } from "@/lib/class-names";

/** A shimmering placeholder block. Size and shape come from `className`, e.g. "h-4 w-40". */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={joinClassNames("shimmer rounded-lg", className)} />;
}
