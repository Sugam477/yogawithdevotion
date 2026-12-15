import type { MetadataRoute } from "next";
import { calUsername } from "@/lib/booking";
import { LEGAL_DOCUMENTS, LEGAL_DOCUMENT_NAMES } from "@/lib/content/legal-documents";
import { SERVICE_PAGES, SERVICE_PAGE_NAMES } from "@/lib/content/service-pages";
import { env } from "@/lib/env";
import { getPublishedBlogPostSlugs } from "@/lib/queries/blog-posts";
import { getPublishedCourseSlugs } from "@/lib/queries/courses";
import { features } from "@/lib/features";
import { getPublishedPdfProgramSlugs } from "@/lib/queries/pdf-programs";

function toAbsoluteUrl(path: string): string {
  return new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();
}

/** Public, indexable pages only. Add each new public route here as it is built. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, pdfPrograms, blogPosts] = await Promise.all([
    getPublishedCourseSlugs(),
    features.pdfPrograms ? getPublishedPdfProgramSlugs() : Promise.resolve([]),
    getPublishedBlogPostSlugs(),
  ]);

  return [
    { url: toAbsoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: toAbsoluteUrl("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: toAbsoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.7 },
    { url: toAbsoluteUrl("/classes"), changeFrequency: "weekly", priority: 0.7 },
    ...SERVICE_PAGE_NAMES.map((servicePageName) => ({
      url: toAbsoluteUrl(SERVICE_PAGES[servicePageName].path),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...(calUsername ? [{ url: toAbsoluteUrl("/book"), changeFrequency: "weekly" as const, priority: 0.9 }] : []),
    { url: toAbsoluteUrl("/courses"), changeFrequency: "weekly", priority: 0.8 },
    ...courses.map((course) => ({
      url: toAbsoluteUrl(`/courses/${course.slug}`),
      lastModified: course.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...(features.pdfPrograms ? [{ url: toAbsoluteUrl("/pdf-programs"), changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    { url: toAbsoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.7 },
    ...blogPosts.map((blogPost) => ({
      url: toAbsoluteUrl(`/blog/${blogPost.slug}`),
      lastModified: blogPost.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...(features.studioEssentials
      ? [{ url: toAbsoluteUrl("/studio-essentials"), changeFrequency: "monthly" as const, priority: 0.5 }]
      : []),
    ...LEGAL_DOCUMENT_NAMES.map((documentName) => ({
      url: toAbsoluteUrl(LEGAL_DOCUMENTS[documentName].path),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
    ...pdfPrograms.map((pdfProgram) => ({
      url: toAbsoluteUrl(`/pdf-programs/${pdfProgram.slug}`),
      lastModified: pdfProgram.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
