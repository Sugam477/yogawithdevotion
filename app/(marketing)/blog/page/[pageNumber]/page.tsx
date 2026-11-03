import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlogPostList, getBlogPostListMetadata } from "@/app/(marketing)/blog/_components/BlogPostList";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { getListPageParams, listPageNumberSchema } from "@/lib/list-pages";
import { getPublishedBlogPosts } from "@/lib/queries/blog-posts";

/** Every page that exists is built ahead; a new one renders on first visit, then stays cached. */
export async function generateStaticParams() {
  const { pageCount } = await getPublishedBlogPosts(1);
  return getListPageParams(pageCount);
}

export async function generateMetadata({ params }: PageProps<"/blog/page/[pageNumber]">): Promise<Metadata> {
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  return parsedPageNumber.success ? getBlogPostListMetadata(parsedPageNumber.data) : { robots: { index: false } };
}

export default function BlogPostListPage({ params }: PageProps<"/blog/page/[pageNumber]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <BlogPostListPageContent params={params} />
    </Suspense>
  );
}

async function BlogPostListPageContent({ params }: Pick<PageProps<"/blog/page/[pageNumber]">, "params">) {
  const parsedPageNumber = listPageNumberSchema.safeParse((await params).pageNumber);
  if (!parsedPageNumber.success) notFound();
  return <BlogPostList pageNumber={parsedPageNumber.data} />;
}
