import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FreePracticeSection } from "@/components/marketing/FreePracticeSection";
import { HeroSection } from "@/components/marketing/HeroSection";
import { NextStepsSection } from "@/components/marketing/NextStepsSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { UpcomingEventsSection, toUpcomingEventCard } from "@/components/marketing/UpcomingEventsSection";
import { WorkshopsSection } from "@/components/marketing/WorkshopsSection";
import { bookSessionLink, calUsername } from "@/lib/booking";
import { getInstagramDirectMessageUrl } from "@/lib/contact";
import { contactLink } from "@/lib/content/navigation";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { getUpcomingEvents } from "@/lib/queries/events";
import { DEFAULT_SHARE_IMAGE, baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import {
  getEventsStructuredData,
  getFaqStructuredData,
  getOrganizationStructuredData,
  serializeStructuredData,
} from "@/lib/structured-data";

const HOME_TITLE = "YogaWithDevotion — Yoga, Pilates & sound healing";
const HOME_DESCRIPTION =
  "Yoga, Mat Pilates, breathwork and sound healing — classes, private sessions, workshops and retreats.";

/** The hero poster doubles as the preview image when the page is shared on WhatsApp or Instagram. */
export async function generateMetadata(): Promise<Metadata> {
  const hero = await getContentBlock("home.hero");
  const previewImages = hero.posterSource
    ? [{ url: hero.posterSource, alt: hero.posterAlternativeText || undefined }]
    : [DEFAULT_SHARE_IMAGE];

  return {
    title: { absolute: HOME_TITLE },
    description: HOME_DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: {
      ...baseOpenGraph,
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      url: "/",
      images: previewImages,
    },
    twitter: { ...baseTwitter, title: HOME_TITLE, description: HOME_DESCRIPTION, images: previewImages },
  };
}

export default async function HomePage() {
  // Each block is cached until the admin saves it, so this page stays static.
  const [
    hero,
    services,
    about,
    freePractice,
    timetable,
    workshops,
    testimonials,
    faq,
    contact,
    upcomingEvents,
  ] = await Promise.all([
    getContentBlock("home.hero"),
    getContentBlock("home.services"),
    getContentBlock("home.about"),
    getContentBlock("home.free-practice"),
    getContentBlock("home.timetable"),
    getContentBlock("home.workshops"),
    getContentBlock("home.testimonials"),
    getContentBlock("home.faq"),
    getContentBlock("site.contact"),
    getUpcomingEvents(),
  ]);

  // One wrapping element: with a fragment, Next scrolled past the hero after navigating here.
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(getOrganizationStructuredData(contact)),
        }}
      />
      {faq.items.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeStructuredData(getFaqStructuredData(faq.items)) }}
        />
      )}
      <HeroSection content={hero} bookSessionLink={bookSessionLink} />
      <ServicesSection services={services.items} enquiryLink={contactLink} />
      <AboutSection content={about} />
      <FreePracticeSection content={freePractice} youtubeChannelUrl={contact.youtubeUrl} />
      <WorkshopsSection content={workshops} enquiryLink={contactLink} />
      <UpcomingEventsSection
        events={upcomingEvents.map(toUpcomingEventCard)}
        enquiryLink={contactLink}
        structuredData={serializeStructuredData(
          getEventsStructuredData(upcomingEvents, contactLink.href),
        )}
      />
      <TestimonialsSection content={testimonials} />
      {/* The booking calendar, weekly timetable and "my approach" live on /book, /classes and /about:
          the home page stays short enough to read on a phone. */}
      <NextStepsSection
        bookingHref={calUsername ? bookSessionLink.href : null}
        weeklyClassCount={timetable.classes.length}
        directMessageHref={getInstagramDirectMessageUrl(contact.instagramUrl)}
      />
      <FaqSection content={faq} />
      <ContactSection content={contact} />
    </div>
  );
}
