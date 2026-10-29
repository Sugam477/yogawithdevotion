import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { BookingSection } from "@/components/marketing/BookingSection";
import type { SessionTypeCardData } from "@/components/marketing/SessionTypeCard";
import { ContactSection } from "@/components/marketing/ContactSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FreePracticeSection } from "@/components/marketing/FreePracticeSection";
import { HeroSection } from "@/components/marketing/HeroSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import {
  UpcomingEventsSection,
  type UpcomingEventCard,
} from "@/components/marketing/UpcomingEventsSection";
import { WeeklyClassesSection } from "@/components/marketing/WeeklyClassesSection";
import { WorkshopsSection } from "@/components/marketing/WorkshopsSection";
import { bookSessionLink, calUsername } from "@/lib/booking";
import { contactLink } from "@/lib/content/navigation";
import { isPaidSessionBookingEnabled } from "@/lib/env";
import { eventKindLabels, formatEventDates } from "@/lib/events";
import { formatInr, formatInrAndUsd, formatUsd } from "@/lib/money";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { getUpcomingEvents, type UpcomingEvent } from "@/lib/queries/events";
import { getPublishedSessionTypes, type PublicSessionType } from "@/lib/queries/session-types";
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

function formatEventPrice(event: UpcomingEvent): string | null {
  const prices = [
    event.priceInPaise === null ? null : formatInr(event.priceInPaise),
    event.priceInCents === null ? null : formatUsd(event.priceInCents),
  ].filter((price) => price !== null);
  return prices.length > 0 ? prices.join(" · ") : null;
}

function toUpcomingEventCard(event: UpcomingEvent): UpcomingEventCard {
  return {
    id: event.id,
    kindLabel: eventKindLabels[event.kind],
    title: event.title,
    description: event.description,
    datesLabel: formatEventDates(event.startsAt, event.endsAt),
    isOnline: event.isOnline,
    location: event.location,
    priceLabel: formatEventPrice(event),
    registrationUrl: event.registrationUrl,
    imageUrl: event.imageUrl,
  };
}

function toSessionTypeCard(sessionType: PublicSessionType): SessionTypeCardData {
  return {
    id: sessionType.id,
    title: sessionType.title,
    description: sessionType.description,
    durationMinutes: sessionType.durationMinutes,
    priceLabel: formatInrAndUsd(sessionType.priceInPaise, sessionType.priceInCents),
  };
}

export default async function HomePage() {
  // Each block is cached until the admin saves it, so this page stays static.
  const [
    hero,
    services,
    about,
    approach,
    freePractice,
    timetable,
    workshops,
    testimonials,
    faq,
    contact,
    upcomingEvents,
    sessionTypes,
  ] = await Promise.all([
    getContentBlock("home.hero"),
    getContentBlock("home.services"),
    getContentBlock("home.about"),
    getContentBlock("home.approach"),
    getContentBlock("home.free-practice"),
    getContentBlock("home.timetable"),
    getContentBlock("home.workshops"),
    getContentBlock("home.testimonials"),
    getContentBlock("home.faq"),
    getContentBlock("site.contact"),
    getUpcomingEvents(),
    // Paid sessions are only sold once the whole pay-then-book flow is configured.
    isPaidSessionBookingEnabled ? getPublishedSessionTypes() : [],
  ]);

  return (
    <>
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
      <ApproachSection content={approach} />
      <FreePracticeSection content={freePractice} youtubeChannelUrl={contact.youtubeUrl} />
      <WeeklyClassesSection content={timetable} enquiryLink={contactLink} />
      <WorkshopsSection content={workshops} enquiryLink={contactLink} />
      <UpcomingEventsSection
        events={upcomingEvents.map(toUpcomingEventCard)}
        enquiryLink={contactLink}
        structuredData={serializeStructuredData(
          getEventsStructuredData(upcomingEvents, contactLink.href),
        )}
      />
      <TestimonialsSection content={testimonials} />
      {calUsername && (
        <BookingSection calUsername={calUsername} sessionTypes={sessionTypes.map(toSessionTypeCard)} />
      )}
      <FaqSection content={faq} />
      <ContactSection content={contact} />
    </>
  );
}
