import { ArrowUpRight } from "lucide-react";
import { BookingCalendar } from "@/components/marketing/BookingCalendar";
import { SessionTypeCard, type SessionTypeCardData } from "@/components/marketing/SessionTypeCard";
import { CardRow, isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCalBookingUrl } from "@/lib/booking";

type BookingSectionProps = {
  calUsername: string;
  /** Paid sessions. When there are any, they replace the open calendar: payment comes first. */
  sessionTypes: SessionTypeCardData[];
};

/**
 * One-to-one sessions, sound healing and consultations. With paid sessions set
 * up, visitors pay first and then pick a time; until then, Cal.com's calendar
 * is shown directly. The calendar loads only when the visitor scrolls near it.
 */
export function BookingSection({ calUsername, sessionTypes }: BookingSectionProps) {
  const hasPaidSessions = sessionTypes.length > 0;

  return (
    <section id="book" className="py-20 md:py-24">
      <Container>
        <SectionHeading
          eyebrow="Book a session"
          title={
            <>
              Choose a time that <em className="italic">suits you</em>
            </>
          }
          description={
            hasPaidSessions
              ? "One-to-one sessions happen online. Pay securely by UPI or card, then pick a slot from my calendar — the video call link arrives by email."
              : "One-to-one sessions, sound healing and consultations happen online. Pick a slot and you will receive the video call link by email."
          }
          isCentered={hasPaidSessions && isPartialRow(sessionTypes.length)}
          className={hasPaidSessions && isCarouselRow(sessionTypes.length) ? "mb-8" : undefined}
        />

        {hasPaidSessions ? (
          <CardRow
            label="Session types"
            items={sessionTypes.map((sessionType) => ({
              key: sessionType.id,
              card: <SessionTypeCard sessionType={sessionType} />,
            }))}
          />
        ) : (
          <>
            <div className="mt-12 overflow-hidden rounded-[22px] border border-line bg-surface p-2 md:p-4">
              <BookingCalendar calLink={calUsername} />
            </div>

            <a
              href={getCalBookingUrl(calUsername)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-saffron-ink hover:underline"
            >
              Calendar not loading? Open the booking page
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </>
        )}
      </Container>
    </section>
  );
}
