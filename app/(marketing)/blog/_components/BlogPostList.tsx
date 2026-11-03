import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Container";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { blogLink } from "@/lib/content/navigation";
import { getListPagePath } from "@/lib/list-pages";
import { getPublishedBlogPosts } from "@/lib/queries/blog-posts";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";

const PAGE_TITLE = "Blog";
const PAGE_DESCRIPTION =
  "Articles on yoga, Mat Pilates, breathwork and sound healing — practical guidance to support your practice at home.";

/** Each page of the list is its own canonical address, so Google can reach every article. */
export function getBlogPostListMetadata(pageNumber: number): Metadata {
  const title = pageNumber === 1 ? PAGE_TITLE : `${PAGE_TITLE} — page ${pageNumber}`;
  const path = getListPagePath(blogLink.href, pageNumber);
  return {
    title,
    description: PAGE_DESCRIPTION,
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title, description: PAGE_DESCRIPTION, url: path },
    twitter: { ...baseTwitter, title, description: PAGE_DESCRIPTION },
  };
}

/** One page of articles, newest first: /blog, or /blog/page/2 and on. */
export async function BlogPostList({ pageNumber }: { pageNumber: number }) {
  const { blogPosts, pageCount } = await getPublishedBlogPosts(pageNumber);
  if (pageNumber > pageCount) notFound();

  return (
    <section className="pb-16 pt-6 md:pb-24 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" className="mb-8" />
        <SectionHeading
          headingLevel="h1"
          eyebrow="Blog"
          title={
            <>
              Notes for your <em className="italic">practice</em>
            </>
          }
          description="Gentle, practical guidance on yoga, breath, movement and sound — to bring the practice into everyday life."
        />

        {blogPosts.length === 0 ? (
          <p className="mt-14 rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            The first articles are on their way. Check back soon.
          </p>
        ) : (
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {blogPosts.map((blogPost) => (
              <li key={blogPost.id}>
                <BlogPostCard blogPost={blogPost} />
              </li>
            ))}
          </ul>
        )}

        <PaginationNav
          label="Article pages"
          listPath={blogLink.href}
          pageNumber={pageNumber}
          pageCount={pageCount}
          previousLabel="← Newer"
          nextLabel="Older →"
        />
      </Container>
    </section>
  );
}
