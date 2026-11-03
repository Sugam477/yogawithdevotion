"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  INVALID_FORM_MESSAGE,
  readTextFields,
  type ActionResult,
  type AdminFormState,
} from "@/lib/admin-forms";
import { requireAdmin } from "@/lib/entitlements";
import {
  BLOG_POSTS_CACHE_TAG,
  createBlogPost,
  deleteBlogPost,
  getBlogPostForAdmin,
  hasBlogPostWithSlug,
  setBlogPostPublished,
  updateBlogPost,
} from "@/lib/queries/blog-posts";
import { blogPostFormSchema } from "@/lib/validations/blog-post";
import { recordIdSchema } from "@/lib/validations/course";

/*
 * Every action here is a public endpoint, and bound ids arrive from the
 * browser, so each one authorises and validates before touching anything:
 * authorise → validate → act → expire caches (CONVENTIONS.md §3).
 */

const BLOG_POST_FIELD_NAMES = [
  "title",
  "slug",
  "excerpt",
  "body",
  "coverImageUrl",
  "coverImageFraming",
  "coverImageAlternativeText",
] as const;

function expireBlogPostCaches() {
  updateTag(BLOG_POSTS_CACHE_TAG);
  refresh();
}

export async function saveBlogPostAction(
  blogPostId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const existingBlogPost = blogPostId === null ? null : await getBlogPostForAdmin(recordIdSchema.parse(blogPostId));
  if (blogPostId !== null && !existingBlogPost) {
    return { errorMessage: "That article no longer exists." };
  }

  const submittedValues = readTextFields(formData, BLOG_POST_FIELD_NAMES);
  const parsedBlogPost = blogPostFormSchema.safeParse(submittedValues);
  if (!parsedBlogPost.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedBlogPost.error).fieldErrors,
      submittedValues,
    };
  }
  const fields = parsedBlogPost.data;

  if (await hasBlogPostWithSlug(fields.slug, existingBlogPost?.id)) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { slug: ["Another article already uses this web address name."] },
      submittedValues,
    };
  }

  if (existingBlogPost === null) {
    const createdBlogPost = await createBlogPost(fields);
    redirect(`/admin/blog/${createdBlogPost.id}`);
  }

  await updateBlogPost(existingBlogPost.id, fields);
  expireBlogPostCaches();
  return { status: "saved", submittedValues };
}

export async function setBlogPostPublishedAction(blogPostId: string, shouldPublish: boolean): Promise<ActionResult> {
  await requireAdmin();
  const blogPost = await getBlogPostForAdmin(recordIdSchema.parse(blogPostId));
  if (!blogPost) return { errorMessage: "That article no longer exists." };

  await setBlogPostPublished(blogPost.id, shouldPublish, shouldPublish && !blogPost.publishedAt ? new Date() : null);
  expireBlogPostCaches();
  return {};
}

export async function deleteBlogPostAction(blogPostId: string): Promise<ActionResult> {
  await requireAdmin();
  const blogPost = await getBlogPostForAdmin(recordIdSchema.parse(blogPostId));
  if (!blogPost) return { errorMessage: "That article no longer exists." };

  await deleteBlogPost(blogPost.id);
  updateTag(BLOG_POSTS_CACHE_TAG);
  redirect("/admin/blog");
}
