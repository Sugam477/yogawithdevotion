import type { Metadata } from "next";
import {
  UpcomingEventsSection,
  toUpcomingEventCard,
  type UpcomingEventCard,
} from "@/components/marketing/UpcomingEventsSection";
import { WeeklyClassesSection } from "@/components/marketing/WeeklyClassesSection";
import { BackLink } from "@/components/ui/BackLink";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { bookSessionLink } from "@/lib/booking";
import { contactLink } from "@/lib/content/navigation";
import { getContentBlock } from "@/lib/queries/content-blocks";
import { getUpcomingEvents } from "@/lib/queries/events";
import { baseOpenGraph, baseTwitter } from "@/lib/site-metadata";
import { getEventsStructuredData, serializeStructuredData } from "@/lib/structured-data";

const PAGE_TITLE = "Weekly classes & events";
const PAGE_DESCRIPTION =
  "My regular weekly yoga, Mat Pilates and sound healing classes, and upcoming workshops and retreats.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/classes" },
  openGraph: { ...baseOpenGraph, title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: "/classes" },
  twitter: { ...baseTwitter, title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

/** The timetable and dated events, kept off the home page so it stays short on phones. */
export default async function ClassesPage() {
  const [timetable, upcomingEvents] = await Promise.all([getContentBlock("home.timetable"), getUpcomingEvents()]);
  const eventCards: UpcomingEventCard[] = upcomingEvents.map(toUpcomingEventCard);
  const hasAnything = timetable.classes.length > 0 || eventCards.length > 0;

  return (
    <div className="pt-6 md:pt-10">
      <Container>
        <BackLink href="/" label="Home" />
        <h1 className="sr-only">{PAGE_TITLE}</h1>
      </Container>
      {/* Pulls the timetable up under the back link; the section's own top padding suits the home page. */}
      <div className="-mt-12 md:-mt-14">
        <WeeklyClassesSection content={timetable} enquiryLink={contactLink} />
      </div>
      <div className={timetable.classes.length === 0 ? "pt-10" : undefined}>
        <UpcomingEventsSection
          events={eventCards}
          enquiryLink={contactLink}
          structuredData={serializeStructuredData(getEventsStructuredData(upcomingEvents, contactLink.href))}
        />
      </div>
      {!hasAnything && (
        <Container className="pb-20 text-center">
          <p className="mx-auto max-w-md text-lg text-muted">
            No group classes are scheduled right now. Book a one-to-one session, or message me to hear about the
            next class.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={bookSessionLink.href}>{bookSessionLink.label}</ButtonLink>
            <ButtonLink href={contactLink.href} variant="outline">
              Contact me
            </ButtonLink>
          </div>
        </Container>
      )}
    </div>
  );
}
