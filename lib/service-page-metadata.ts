import type { Metadata } from "next";
import type { ServicePageDefinition } from "@/lib/content/service-pages";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";

/** A service page's search snippet and social preview, from the title and description the admin wrote. */
export async function getServicePageMetadata(servicePage: ServicePageDefinition): Promise<Metadata> {
  const content = await getContentBlock(servicePage.blockKey);
  const { seoTitle: title, metaDescription: description } = content;

  return {
    // The admin's title already names the site, so the layout's suffix is skipped.
    title: { absolute: title },
    description,
    alternates: { canonical: servicePage.path },
    openGraph: { ...baseOpenGraph, title, description, url: servicePage.path },
    twitter: { ...baseTwitter, title, description },
  };
}
