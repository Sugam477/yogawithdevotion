import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseList, getCourseListMetadata } from "@/app/(marketing)/courses/_components/CourseList";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { getListPageParams, listPageNumberSchema } from "@/lib/list-pages";
import { getPublishedCourses } from "@/lib/queries/courses";

/** Every page that exists is built ahead; a new one renders on first visit, then stays cached. */
export async function generateStaticParams() {
  const { pageCount } = await getPublishedCourses(1);
  return getListPageParams(pageCount);
}

export async function generateMetadata({ params }: PageProps<"/courses/page/[pageNumber]">): Promise<Metadata> {
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  return parsedPageNumber.success ? getCourseListMetadata(parsedPageNumber.data) : { robots: { index: false } };
}

export default function CourseListPage({ params }: PageProps<"/courses/page/[pageNumber]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CourseListPageContent params={params} />
    </Suspense>
  );
}

async function CourseListPageContent({ params }: Pick<PageProps<"/courses/page/[pageNumber]">, "params">) {
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  if (!parsedPageNumber.success) notFound();
  return <CourseList pageNumber={parsedPageNumber.data} />;
}
