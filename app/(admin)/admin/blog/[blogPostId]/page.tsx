import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { BlogPostForm } from "@/components/admin/blog/BlogPostForm";
import { toBlogPostFormValues } from "@/components/admin/blog/blog-post-form-values";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { deleteBlogPostAction, setBlogPostPublishedAction } from "@/lib/blog-post-actions";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { getBlogPostForAdmin } from "@/lib/queries/blog-posts";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit article" };

export default async function EditBlogPostPage({ params }: PageProps<"/admin/blog/[blogPostId]">) {
  await requireAdminOrRedirect();
  const parsedBlogPostId = recordIdSchema.safeParse((await params).blogPostId);
  if (!parsedBlogPostId.success) notFound();
  const blogPost = await getBlogPostForAdmin(parsedBlogPostId.data);
  if (!blogPost) notFound();

  return (
    <>
      <Link href="/admin/blog" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All articles
      </Link>
      <AdminPageHeading
        title={blogPost.title}
        description={blogPost.isPublished ? "Published — anyone can read this article." : "Draft — only you can see this article."}
        viewOnSiteHref={blogPost.isPublished ? `/blog/${blogPost.slug}` : undefined}
      />

      <div className="mb-12 flex flex-wrap items-start gap-3">
        <Badge tone={blogPost.isPublished ? "success" : "neutral"} className="mt-3">
          {blogPost.isPublished ? "Published" : "Draft"}
        </Badge>
        <ActionButton
          action={setBlogPostPublishedAction.bind(null, blogPost.id, !blogPost.isPublished)}
          variant={blogPost.isPublished ? "outline" : "secondary"}
        >
          {blogPost.isPublished ? "Unpublish" : "Publish"}
        </ActionButton>
      </div>

      <section aria-labelledby="blog-post-details-heading" className="mb-16">
        <h2 id="blog-post-details-heading" className="mb-6 text-xl font-semibold text-ink">
          Article
        </h2>
        <BlogPostForm
          blogPostId={blogPost.id}
          initialValues={toBlogPostFormValues(blogPost)}
          isMediaUploadEnabled={isMediaUploadEnabled}
        />
      </section>

      <section aria-labelledby="danger-heading" className="rounded-xl border border-danger/40 p-6">
        <h2 id="danger-heading" className="text-lg font-semibold text-ink">
          Delete this article
        </h2>
        <p className="mb-5 mt-2 max-w-prose text-sm text-muted">
          Removes it for good. To hide it but keep it for later, unpublish it instead.
        </p>
        <ActionButton
          action={deleteBlogPostAction.bind(null, blogPost.id)}
          confirmMessage={`Delete “${blogPost.title}”? This can't be undone.`}
        >
          Delete article
        </ActionButton>
      </section>
    </>
  );
}
