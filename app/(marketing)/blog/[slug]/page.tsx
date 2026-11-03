import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody } from "@/components/marketing/ArticleBody";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { BackLink } from "@/components/ui/BackLink";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { FramedImage } from "@/components/ui/FramedImage";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { getReadingMinutes } from "@/lib/article-body";
import { bookSessionLink } from "@/lib/booking";
import { blogLink, coursesLink } from "@/lib/content/navigation";
import { formatDate } from "@/lib/dates";
import {
  getOtherPublishedBlogPosts,
  getPublishedBlogPostBySlug,
  getPublishedBlogPostSlugs,
} from "@/lib/queries/blog-posts";
import { DEFAULT_SHARE_IMAGE, baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { getBlogPostStructuredData, serializeStructuredData } from "@/lib/structured-data";
import { courseSlugSchema } from "@/lib/validations/course";

const MORE_ARTICLES_COUNT = 3;

/** Published articles are rendered at build time; new ones render on first visit, then stay cached. */
export async function generateStaticParams() {
  const blogPosts = await getPublishedBlogPostSlugs();
  // Cache Components needs at least one entry to validate the route at build time.
  return blogPosts.length > 0 ? blogPosts.map((blogPost) => ({ slug: blogPost.slug })) : [{ slug: "placeholder" }];
}

async function getBlogPostFromParams(params: Promise<{ slug: string }>) {
  const parsedSlug = courseSlugSchema.safeParse((await params).slug);
  return parsedSlug.success ? getPublishedBlogPostBySlug(parsedSlug.data) : null;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const blogPost = await getBlogPostFromParams(params);
  if (!blogPost) return { title: "Article not found", robots: { index: false } };

  const path = `${blogLink.href}/${blogPost.slug}`;
  const images = blogPost.coverImageUrl ? [{ url: blogPost.coverImageUrl }] : [DEFAULT_SHARE_IMAGE];
  return {
    title: blogPost.title,
    description: blogPost.excerpt,
    alternates: { canonical: path },
    openGraph: {
      ...baseOpenGraph,
      type: "article",
      title: blogPost.title,
      description: blogPost.excerpt,
      url: path,
      images,
      ...(blogPost.publishedAt ? { publishedTime: blogPost.publishedAt.toISOString() } : {}),
      modifiedTime: blogPost.updatedAt.toISOString(),
    },
    twitter: { ...baseTwitter, title: blogPost.title, description: blogPost.excerpt, images },
  };
}

// Reading the URL inside a boundary keeps client navigation instant; prerendered
// slugs still ship as complete static HTML.
export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}

async function BlogPostContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const blogPost = await getBlogPostFromParams(params);
  if (!blogPost) notFound();

  const otherBlogPosts = await getOtherPublishedBlogPosts(blogPost.id, MORE_ARTICLES_COUNT);
  const readingMinutes = getReadingMinutes(blogPost.body);

  return (
    <>
      <article className="pb-16 pt-6 md:pb-20 md:pt-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeStructuredData(getBlogPostStructuredData(blogPost)) }}
        />
        {/* The text column is about 70 characters wide: the comfortable reading width. */}
        <Container>
          <div className="mx-auto max-w-3xl">
            <BackLink href={blogLink.href} label="All articles" className="mb-8" />
            <Eyebrow className="mb-4">
              {blogPost.publishedAt && (
                <>
                  <time dateTime={blogPost.publishedAt.toISOString()}>{formatDate(blogPost.publishedAt)}</time>
                  {" · "}
                </>
              )}
              {readingMinutes} min read
            </Eyebrow>
            <h1 className="font-display text-4xl leading-[1.05] text-ink md:text-6xl">{blogPost.title}</h1>
            <p className="mt-6 text-xl leading-relaxed text-muted">{blogPost.excerpt}</p>
          </div>
        </Container>

        {blogPost.coverImageUrl && (
          <Container className="mt-10">
            <div className="relative mx-auto aspect-video max-w-5xl overflow-hidden rounded-[22px] bg-sand">
              <FramedImage
                src={blogPost.coverImageUrl}
                alt={blogPost.coverImageAlternativeText ?? ""}
                sizes="(min-width: 1024px) 1024px, 100vw"
                framing={blogPost.coverImageFraming}
                preload
              />
            </div>
          </Container>
        )}

        <Container className="mt-10 md:mt-14">
          <div className="mx-auto max-w-3xl">
            <ArticleBody body={blogPost.body} />

            <aside className="mt-14 rounded-[22px] border border-saffron-line bg-saffron-soft p-6 md:p-8">
              <p className="font-display text-3xl leading-tight text-ink">Practise this with me</p>
              <p className="mt-3 leading-relaxed text-muted">
                Guidance makes the difference. Book a one-to-one session, or follow a video course at your own pace.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={bookSessionLink.href}>
                  {bookSessionLink.label} <ArrowRight size={18} aria-hidden />
                </ButtonLink>
                <ButtonLink href={coursesLink.href} variant="outline">
                  {coursesLink.label}
                </ButtonLink>
              </div>
            </aside>
          </div>
        </Container>
      </article>

      {otherBlogPosts.length > 0 && (
        <section aria-labelledby="more-articles-heading" className="border-t border-line py-16 md:py-20">
          <Container>
            <h2 id="more-articles-heading" className="font-display text-3xl text-ink md:text-4xl">
              Keep reading
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {otherBlogPosts.map((otherBlogPost) => (
                <li key={otherBlogPost.id}>
                  <BlogPostCard blogPost={otherBlogPost} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
