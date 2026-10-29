import { BookingOptions } from "@/components/marketing/BookingOptions";
import type { SessionTypeCardData } from "@/components/marketing/SessionTypeCard";
import { isCarouselRow, isPartialRow } from "@/components/ui/CardRow";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type BookingSectionProps = {
  calUsername: string;
  /** Paid sessions. When there are any, they replace the open calendar: payment comes first. */
  sessionTypes: SessionTypeCardData[];
};

/**
 * One-to-one sessions, sound healing and consultations on the home page. The
 * focused version, for Instagram visitors, is the /book page.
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

        <BookingOptions calUsername={calUsername} sessionTypes={sessionTypes} />
      </Container>
    </section>
  );
}
