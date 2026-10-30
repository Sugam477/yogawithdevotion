import { ArrowRight, CalendarDays, MapPin, MonitorPlay } from "lucide-react";
import Link from "next/link";
import { FramedImage } from "@/components/ui/FramedImage";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CardRow, isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { NavigationLink } from "@/lib/content/navigation";
import { eventKindLabels, formatEventDates } from "@/lib/events";
import { formatInr, formatUsd } from "@/lib/money";
import type { UpcomingEvent } from "@/lib/queries/events";

export type UpcomingEventCard = {
  id: string;
  kindLabel: string;
  title: string;
  description: string;
  datesLabel: string;
  isOnline: boolean;
  location: string;
  /** Already formatted, e.g. "₹1,500 · $20"; null when no price is shown. */
  priceLabel: string | null;
  registrationUrl: string | null;
  imageUrl: string | null;
  imageFraming: string | null;
};

function formatEventPrice(event: UpcomingEvent): string | null {
  const prices = [
    event.priceInPaise === null ? null : formatInr(event.priceInPaise),
    event.priceInCents === null ? null : formatUsd(event.priceInCents),
  ].filter((price) => price !== null);
  return prices.length > 0 ? prices.join(" · ") : null;
}

export function toUpcomingEventCard(event: UpcomingEvent): UpcomingEventCard {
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
    imageFraming: event.imageFraming,
  };
}

type UpcomingEventsSectionProps = {
  events: UpcomingEventCard[];
  enquiryLink: NavigationLink;
  /** Serialised JSON-LD for the events, from lib/structured-data.ts. */
  structuredData: string;
};

/** Hidden entirely while nothing is scheduled. */
export function UpcomingEventsSection({ events, enquiryLink, structuredData }: UpcomingEventsSectionProps) {
  if (events.length === 0) return null;

  return (
    <section id="upcoming" className="scroll-mt-24 pb-20 md:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Container>
        <SectionHeading
          eyebrow="Upcoming"
          title={
            <>
              Join me <em className="italic">soon</em>
            </>
          }
          description="Workshops, retreats and live classes with dates set. Times are India time (IST)."
          isCentered={isPartialRow(events.length)}
          className={isCarouselRow(events.length) ? "mb-8" : undefined}
        />

        <CardRow
          label="Upcoming events"
          items={events.map((event) => ({
            key: event.id,
            card: <EventCard event={event} enquiryHref={enquiryLink.href} />,
          }))}
        />
      </Container>
    </section>
  );
}

const linkClassName =
  "mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron";

function EventCard({ event, enquiryHref }: { event: UpcomingEventCard; enquiryHref: string }) {
  const LocationIcon = event.isOnline ? MonitorPlay : MapPin;

  return (
    <Card className="flex h-full w-full flex-col overflow-hidden p-0 hover-lift">
      {event.imageUrl && (
        <div className="relative aspect-[4/3] bg-sand">
          <FramedImage
            src={event.imageUrl}
            alt=""
            sizes="(min-width: 1280px) 440px, (min-width: 768px) 50vw, 100vw"
            framing={event.imageFraming}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-7">
        <div className="flex flex-wrap gap-2">
          <Badge tone="accent">{event.kindLabel}</Badge>
          {event.isOnline && <Badge>Online</Badge>}
        </div>
        <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">{event.title}</h3>

        <dl className="mt-4 space-y-2 text-sm text-muted">
          <div className="flex items-start gap-2">
            <dt className="sr-only">When</dt>
            <CalendarDays size={16} className="mt-0.5 shrink-0 text-saffron-ink" aria-hidden />
            <dd>{event.datesLabel}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="sr-only">Where</dt>
            <LocationIcon size={16} className="mt-0.5 shrink-0 text-saffron-ink" aria-hidden />
            <dd>{event.location}</dd>
          </div>
        </dl>

        <p className="mt-4 flex-1 leading-relaxed text-muted">{event.description}</p>
        {event.priceLabel && <p className="mt-4 font-semibold text-ink">{event.priceLabel}</p>}

        {event.registrationUrl ? (
          <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            Register <ArrowRight size={16} aria-hidden />
            <span className="sr-only">for {event.title} (opens in a new tab)</span>
          </a>
        ) : (
          <Link href={enquiryHref} className={linkClassName}>
            Enquire to join <ArrowRight size={16} aria-hidden />
            <span className="sr-only">{event.title}</span>
          </Link>
        )}
      </div>
    </Card>
  );
}
