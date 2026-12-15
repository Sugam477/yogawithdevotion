import { CalendarCheck2, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SessionScheduler } from "@/components/student/SessionScheduler";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { calUsername, getCalEventLink } from "@/lib/booking";
import { SESSION_BOOKING_METADATA_KEY } from "@/lib/cal";
import { formatDateTime } from "@/lib/dates";
import { STUDENT_HOME_PATH, canViewSessionBooking, requireSignedInUserOrRedirect } from "@/lib/entitlements";

export const metadata: Metadata = { title: "Your session" };

/** Where a student picks the time for a session they've paid for, or sees when it is. */
// Reading the session is request-time work: its own boundary keeps navigation here instant.
export default function SessionBookingPage({ params }: PageProps<"/my-practice/sessions/[sessionBookingId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <SessionBookingContent params={params} />
    </Suspense>
  );
}

async function SessionBookingContent({
  params,
}: Pick<PageProps<"/my-practice/sessions/[sessionBookingId]">, "params">) {
  await requireSignedInUserOrRedirect();
  const access = await canViewSessionBooking((await params).sessionBookingId);
  // Someone else's session looks exactly like one that doesn't exist.
  if (!access.isAllowed) notFound();
  const { sessionBooking, user } = access;
  const { sessionType } = sessionBooking;

  if (sessionBooking.status === "REFUNDED") {
    return (
      <Container className="py-12 md:py-20">
        <Card className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-sand text-muted">
            <ReceiptText size={26} aria-hidden />
          </span>
          <h1 className="font-display text-3xl text-ink md:text-4xl">This session was refunded</h1>
          <p className="text-muted">
            Your payment for <strong className="text-ink">{sessionType.title}</strong> has been returned to your
            original payment method, so there is no time to book.
          </p>
          <ButtonLink href={STUDENT_HOME_PATH} variant="outline">
            My practice
          </ButtonLink>
        </Card>
      </Container>
    );
  }

  if (sessionBooking.status === "SCHEDULED" && sessionBooking.startsAt) {
    return (
      <Container className="py-12 md:py-20">
        <Card className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-green-soft text-green-ink">
            <CalendarCheck2 size={26} aria-hidden />
          </span>
          <h1 className="font-display text-3xl text-ink md:text-4xl">You&rsquo;re booked</h1>
          <p className="text-muted">
            <strong className="text-ink">{sessionType.title}</strong> ({sessionType.durationMinutes} min) on{" "}
            <strong className="text-ink">{formatDateTime(sessionBooking.startsAt)}</strong>.
          </p>
          <p className="text-sm text-muted">
            The video call link is in your confirmation email from Cal.com. To change the time, use the
            reschedule link in that email.
          </p>
          <ButtonLink href={STUDENT_HOME_PATH} variant="outline">
            My practice
          </ButtonLink>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow className="mb-3">Your paid session</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">Choose a time</h1>
      <p className="mt-4 max-w-prose text-lg text-muted">
        <strong className="text-ink">{sessionType.title}</strong>, {sessionType.durationMinutes} min, is paid for.
        Pick any free slot below — the video call link arrives by email.
      </p>

      {calUsername ? (
        <div className="mt-10 overflow-hidden rounded-[22px] border border-line bg-surface p-2 md:p-4">
          <SessionScheduler
            calLink={getCalEventLink(calUsername, sessionType.calEventSlug)}
            attendee={{ name: user.name ?? "", email: user.email }}
            bookingMetadata={{ [SESSION_BOOKING_METADATA_KEY]: sessionBooking.id }}
          />
        </div>
      ) : (
        <p className="mt-10 text-muted">Booking is not available right now. Please contact us to arrange a time.</p>
      )}
    </Container>
  );
}
