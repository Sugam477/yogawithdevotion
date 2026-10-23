import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ApproachSection } from "@/components/marketing/ApproachSection";
import { BookingSection } from "@/components/marketing/BookingSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { FaqSection } from "@/components/marketing/FaqSection";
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
import { eventKindLabels, formatEventDates } from "@/lib/events";
import { formatInr, formatUsd } from "@/lib/money";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { getUpcomingEvents, type UpcomingEvent } from "@/lib/queries/events";
import { getEventsStructuredData, serializeStructuredData } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: "YogaWithDevotion — Yoga, Pilates & sound healing" },
  description:
    "Yoga, Mat Pilates, breathwork and sound healing — classes, private sessions, workshops and retreats.",
  alternates: { canonical: "/" },
};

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

export default async function HomePage() {
  // Each block is cached until the admin saves it, so this page stays static.
  const [
    hero,
    services,
    about,
    approach,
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
    getContentBlock("home.approach"),
    getContentBlock("home.timetable"),
    getContentBlock("home.workshops"),
    getContentBlock("home.testimonials"),
    getContentBlock("home.faq"),
    getContentBlock("site.contact"),
    getUpcomingEvents(),
  ]);

  return (
    <>
      <HeroSection content={hero} bookSessionLink={bookSessionLink} />
      <ServicesSection services={services.items} enquiryLink={contactLink} />
      <AboutSection content={about} />
      <ApproachSection content={approach} />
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
      {calUsername && <BookingSection calUsername={calUsername} />}
      <FaqSection content={faq} />
      <ContactSection content={contact} />
    </>
  );
}
