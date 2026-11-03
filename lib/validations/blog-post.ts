import { z } from "zod";
import { imageFramingSchema } from "@/lib/image-framing";
import { courseSlugSchema } from "@/lib/validations/course";
import { mediaSourceSchema } from "@/lib/validations/media-source";

/** Field names match the form inputs, so errors land next to the right field. */
export const blogPostFormSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(120),
    slug: courseSlugSchema,
    excerpt: z.string().trim().min(1, "Write a short summary.").max(300),
    body: z.string().trim().min(1, "Write the article.").max(50_000),
    coverImageUrl: mediaSourceSchema,
    coverImageFraming: imageFramingSchema,
    coverImageAlternativeText: z.string().trim().max(200),
  })
  .transform((blogPost) => ({
    ...blogPost,
    coverImageUrl: blogPost.coverImageUrl === "" ? null : blogPost.coverImageUrl,
    coverImageFraming: blogPost.coverImageFraming === "" ? null : blogPost.coverImageFraming,
    coverImageAlternativeText: blogPost.coverImageAlternativeText === "" ? null : blogPost.coverImageAlternativeText,
  }));

export type BlogPostFields = z.output<typeof blogPostFormSchema>;
