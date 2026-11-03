import Link from "next/link";
import { getListPagePath } from "@/lib/list-pages";

type PaginationNavProps = {
  /** For screen readers, e.g. "Course pages". */
  label: string;
  listPath: string;
  pageNumber: number;
  pageCount: number;
  previousLabel?: string;
  nextLabel?: string;
};

const linkClassName = "min-h-11 py-3 font-semibold text-saffron-ink";

/** Previous / "Page 2 of 5" / Next under a public list. Hidden when there is one page. */
export function PaginationNav({
  label,
  listPath,
  pageNumber,
  pageCount,
  previousLabel = "← Previous",
  nextLabel = "Next →",
}: PaginationNavProps) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label={label} className="mt-10 flex items-center justify-between text-sm">
      {pageNumber > 1 ? (
        <Link href={getListPagePath(listPath, pageNumber - 1)} className={linkClassName}>
          {previousLabel}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted">
        Page {pageNumber} of {pageCount}
      </span>
      {pageNumber < pageCount ? (
        <Link href={getListPagePath(listPath, pageNumber + 1)} className={linkClassName}>
          {nextLabel}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
