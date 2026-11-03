import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { BlogPostFields } from "@/lib/validations/blog-post";

export const ADMIN_BLOG_POSTS_PAGE_SIZE = 20;
export const PUBLIC_BLOG_POSTS_PAGE_SIZE = 12;

/** Expired after every blog change; public queries tag themselves with it. */
export const BLOG_POSTS_CACHE_TAG = "blog-posts";

const publishedWhere = { isPublished: true, publishedAt: { not: null } };
const newestFirst = [{ publishedAt: "desc" as const }, { id: "asc" as const }];

// Cards never need the body, which can be long.
const blogPostCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImageUrl: true,
  coverImageFraming: true,
  publishedAt: true,
} as const;

export async function getPublishedBlogPosts(pageNumber: number) {
  "use cache";
  cacheLife("max");
  cacheTag(BLOG_POSTS_CACHE_TAG);

  const [blogPosts, totalBlogPostCount] = await db.$transaction([
    db.blogPost.findMany({
      where: publishedWhere,
      orderBy: newestFirst,
      skip: (pageNumber - 1) * PUBLIC_BLOG_POSTS_PAGE_SIZE,
      take: PUBLIC_BLOG_POSTS_PAGE_SIZE,
      select: blogPostCardSelect,
    }),
    db.blogPost.count({ where: publishedWhere }),
  ]);
  return {
    blogPosts,
    pageCount: Math.max(1, Math.ceil(totalBlogPostCount / PUBLIC_BLOG_POSTS_PAGE_SIZE)),
  };
}

export type BlogPostCardFields = Awaited<ReturnType<typeof getPublishedBlogPosts>>["blogPosts"][number];

export async function getPublishedBlogPostBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(BLOG_POSTS_CACHE_TAG);

  return db.blogPost.findFirst({
    where: { slug, ...publishedWhere },
    select: { ...blogPostCardSelect, body: true, coverImageAlternativeText: true, updatedAt: true },
  });
}

export type PublicBlogPost = NonNullable<Awaited<ReturnType<typeof getPublishedBlogPostBySlug>>>;

/** "Keep reading" under an article: the newest others. */
export async function getOtherPublishedBlogPosts(exceptBlogPostId: string, limit: number) {
  "use cache";
  cacheLife("max");
  cacheTag(BLOG_POSTS_CACHE_TAG);

  return db.blogPost.findMany({
    where: { ...publishedWhere, NOT: { id: exceptBlogPostId } },
    orderBy: newestFirst,
    take: limit,
    select: blogPostCardSelect,
  });
}

/** Slugs for the sitemap and static generation. */
export async function getPublishedBlogPostSlugs() {
  "use cache";
  cacheLife("max");
  cacheTag(BLOG_POSTS_CACHE_TAG);

  return db.blogPost.findMany({
    where: publishedWhere,
    orderBy: newestFirst,
    select: { slug: true, updatedAt: true },
  });
}

export async function getBlogPostsForAdmin(pageNumber: number) {
  const [blogPosts, totalBlogPostCount] = await db.$transaction([
    db.blogPost.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      skip: (pageNumber - 1) * ADMIN_BLOG_POSTS_PAGE_SIZE,
      take: ADMIN_BLOG_POSTS_PAGE_SIZE,
      select: { id: true, title: true, isPublished: true, publishedAt: true, updatedAt: true },
    }),
    db.blogPost.count(),
  ]);
  return {
    blogPosts,
    totalBlogPostCount,
    pageCount: Math.max(1, Math.ceil(totalBlogPostCount / ADMIN_BLOG_POSTS_PAGE_SIZE)),
  };
}

export async function getBlogPostForAdmin(blogPostId: string) {
  return db.blogPost.findUnique({
    where: { id: blogPostId },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      body: true,
      coverImageUrl: true,
      coverImageFraming: true,
      coverImageAlternativeText: true,
      isPublished: true,
      publishedAt: true,
    },
  });
}

export async function hasBlogPostWithSlug(slug: string, exceptBlogPostId?: string) {
  const blogPost = await db.blogPost.findFirst({
    where: { slug, ...(exceptBlogPostId ? { NOT: { id: exceptBlogPostId } } : {}) },
    select: { id: true },
  });
  return Boolean(blogPost);
}

export async function createBlogPost(fields: BlogPostFields) {
  return db.blogPost.create({ data: fields, select: { id: true } });
}

export async function updateBlogPost(blogPostId: string, fields: BlogPostFields) {
  await db.blogPost.update({ where: { id: blogPostId }, data: fields });
}

/** The first publish sets the date; later re-publishes keep it. */
export async function setBlogPostPublished(blogPostId: string, isPublished: boolean, publishedAt: Date | null) {
  await db.blogPost.update({
    where: { id: blogPostId },
    data: { isPublished, ...(publishedAt ? { publishedAt } : {}) },
  });
}

export async function deleteBlogPost(blogPostId: string) {
  await db.blogPost.delete({ where: { id: blogPostId } });
}
