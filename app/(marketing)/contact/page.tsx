import type { Metadata } from "next";
import { ContactSection } from "@/components/marketing/ContactSection";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";

const PAGE_TITLE = "Contact";
const PAGE_DESCRIPTION =
  "Ask about yoga, Mat Pilates and sound healing classes, private sessions or workshops — by WhatsApp, email or Instagram.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/contact" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

/** Its own page, so "Contact" links always land here — a hash link to the home page can silently do nothing. */
export default async function ContactPage() {
  const contact = await getContentBlock("site.contact");
  return <ContactSection content={contact} headingLevel="h1" />;
}
