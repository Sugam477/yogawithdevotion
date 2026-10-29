import { ArrowUpRight } from "lucide-react";
import { BookingCalendar } from "@/components/marketing/BookingCalendar";
import { SessionTypeCard, type SessionTypeCardData } from "@/components/marketing/SessionTypeCard";
import { CardRow } from "@/components/ui/CardRow";
import { getCalBookingUrl } from "@/lib/booking";

type BookingOptionsProps = {
  calUsername: string;
  /** Paid sessions. When there are any, they replace the open calendar: payment comes first. */
  sessionTypes: SessionTypeCardData[];
};

/**
 * With paid sessions set up, visitors pay first and then pick a time; until
 * then, Cal.com's calendar is shown directly. The calendar loads only when the
 * visitor scrolls near it.
 */
export function BookingOptions({ calUsername, sessionTypes }: BookingOptionsProps) {
  if (sessionTypes.length > 0) {
    return (
      <CardRow
        label="Session types"
        items={sessionTypes.map((sessionType) => ({
          key: sessionType.id,
          card: <SessionTypeCard sessionType={sessionType} />,
        }))}
      />
    );
  }

  return (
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
  );
}
