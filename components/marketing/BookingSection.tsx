import { ArrowUpRight } from "lucide-react";
import { BookingCalendar } from "@/components/marketing/BookingCalendar";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCalBookingUrl } from "@/lib/booking";

type BookingSectionProps = {
  calUsername: string;
};

/**
 * Cal.com calendar for 1:1 sessions, sound healing and consultations. Cal.com
 * sends the video-call link by email. The calendar loads only when the visitor
 * scrolls near it; the link below works even if it never does.
 */
export function BookingSection({ calUsername }: BookingSectionProps) {
  return (
    <section id="book" className="py-24 md:py-30">
      <Container>
        <SectionHeading
          eyebrow="Book a session"
          title={
            <>
              Choose a time that <em className="italic">suits you</em>
            </>
          }
          description="One-to-one sessions, sound healing and consultations happen online. Pick a slot and you will receive the video call link by email."
        />

        <div className="mt-12 overflow-hidden rounded-[22px] border border-line bg-surface p-2 md:p-4">
          <BookingCalendar calUsername={calUsername} />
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
      </Container>
    </section>
  );
}
