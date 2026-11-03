import { BlogPostList, getBlogPostListMetadata } from "@/app/(marketing)/blog/_components/BlogPostList";

export const metadata = getBlogPostListMetadata(1);

/** Page 1 of the blog. It reads nothing from the request, so it is built once and cached. */
export default function BlogPage() {
  return <BlogPostList pageNumber={1} />;
}
