import { z } from "zod";

/*
 * Public lists (courses, PDF programs, blog) page as /courses, /courses/page/2,
 * … rather than ?page=2. A query string makes Next.js render the list afresh on
 * every visit; a path lets each page be built once and cached until an admin
 * edit expires it.
 */

/** The path segment before the page number. No course, program or article may use it as its slug. */
export const LIST_PAGE_SEGMENT = "page";

export function getListPagePath(listPath: string, pageNumber: number): string {
  return pageNumber === 1 ? listPath : `${listPath}/${LIST_PAGE_SEGMENT}/${pageNumber}`;
}

/** Page 1 lives at the list's own address, so a numbered page starts at 2. */
export const listPageNumberSchema = z.coerce.number().int().min(2).max(10_000);

/** Pages 2…pageCount, for generateStaticParams. Cache Components needs at least one entry. */
export function getListPageParams(pageCount: number): { pageNumber: string }[] {
  const pageNumbers = Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => String(index + 2));
  return (pageNumbers.length > 0 ? pageNumbers : ["2"]).map((pageNumber) => ({ pageNumber }));
}
