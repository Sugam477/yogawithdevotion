import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { BlogPostForm } from "@/components/admin/blog/BlogPostForm";
import { emptyBlogPostFormValues } from "@/components/admin/blog/blog-post-form-values";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "New article" };

export default async function NewBlogPostPage() {
  await requireAdminOrRedirect();

  return (
    <>
      <Link href="/admin/blog" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← All articles
      </Link>
      <AdminPageHeading title="New article" description="It starts as a draft. Publish it when it's ready." />
      <BlogPostForm blogPostId={null} initialValues={emptyBlogPostFormValues} isMediaUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
