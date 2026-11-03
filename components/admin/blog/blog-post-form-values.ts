import type { BlogPostFormValues } from "@/components/admin/blog/BlogPostForm";

type StoredBlogPost = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImageUrl: string | null;
  coverImageFraming: string | null;
  coverImageAlternativeText: string | null;
};

export const emptyBlogPostFormValues: BlogPostFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  coverImageUrl: "",
  coverImageFraming: "",
  coverImageAlternativeText: "",
};

export function toBlogPostFormValues(blogPost: StoredBlogPost): BlogPostFormValues {
  return {
    title: blogPost.title,
    slug: blogPost.slug,
    excerpt: blogPost.excerpt,
    body: blogPost.body,
    coverImageUrl: blogPost.coverImageUrl ?? "",
    coverImageFraming: blogPost.coverImageFraming ?? "",
    coverImageAlternativeText: blogPost.coverImageAlternativeText ?? "",
  };
}
