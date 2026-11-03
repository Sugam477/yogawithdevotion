import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { formatDate } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { getBlogPostsForAdmin } from "@/lib/queries/blog-posts";

export const metadata: Metadata = { title: "Blog" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

export default async function AdminBlogPage({ searchParams }: PageProps<"/admin/blog">) {
  await requireAdminOrRedirect();
  const pageNumber = pageNumberSchema.parse((await searchParams).page);
  const { blogPosts, totalBlogPostCount, pageCount } = await getBlogPostsForAdmin(pageNumber);

  return (
    <>
      <AdminPageHeading
        title="Blog"
        description="Articles that help people find you on Google. Drafts are only visible here."
        viewOnSiteHref="/blog"
      />
      <ButtonLink href="/admin/blog/new" className="mb-8">
        <Plus size={18} aria-hidden /> New article
      </ButtonLink>

      {totalBlogPostCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          No articles yet. Write one, then publish it when it&rsquo;s ready.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {blogPosts.map((blogPost) => (
            <li key={blogPost.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/blog/${blogPost.id}`} className="text-lg font-semibold text-ink hover:text-saffron-ink">
                  {blogPost.title}
                </Link>
                <Badge tone={blogPost.isPublished ? "success" : "neutral"}>
                  {blogPost.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted">
                {blogPost.isPublished && blogPost.publishedAt
                  ? `Published ${formatDate(blogPost.publishedAt)}`
                  : `Last edited ${formatDate(blogPost.updatedAt)}`}
              </p>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Article pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={`/admin/blog?page=${pageNumber - 1}`} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={`/admin/blog?page=${pageNumber + 1}`} className="font-semibold text-saffron-ink">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
