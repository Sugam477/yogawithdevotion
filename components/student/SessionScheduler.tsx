"use client";

import { useCallback, useState } from "react";
import { BookingCalendar } from "@/components/marketing/BookingCalendar";
import { OrderStatusRefresher } from "@/components/student/OrderStatusRefresher";

type SessionSchedulerProps = {
  calLink: string;
  attendee: { name: string; email: string };
  /** Carried on the Cal.com booking so its webhook knows which paid session it claims. */
  bookingMetadata: Record<string, string>;
};

/**
 * The Cal.com calendar for one paid session. Booking here records nothing by
 * itself: once Cal.com confirms, the page refreshes until the webhook has
 * linked the booking (CLAUDE.md §5, never trust the browser).
 */
export function SessionScheduler({ calLink, attendee, bookingMetadata }: SessionSchedulerProps) {
  const [isBooked, setIsBooked] = useState(false);
  const handleBookingSuccessful = useCallback(() => setIsBooked(true), []);

  return (
    <>
      {isBooked && <OrderStatusRefresher />}
      <BookingCalendar
        calLink={calLink}
        attendee={attendee}
        bookingMetadata={bookingMetadata}
        onBookingSuccessful={handleBookingSuccessful}
      />
    </>
  );
}
