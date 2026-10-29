import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";

const PAGE_TITLE = "About me";
const PAGE_DESCRIPTION =
  "Who I am, how I teach yoga, Mat Pilates and sound healing, and the principles behind every class.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/about" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

export default async function AboutPage() {
  const [about, approach] = await Promise.all([getContentBlock("home.about"), getContentBlock("home.approach")]);
  // One wrapping element: with a fragment, Next scrolled to the second section after navigating here.
  return (
    <div>
      <AboutSection content={about} headingLevel="h1" />
      <ApproachSection content={approach} />
    </div>
  );
}
