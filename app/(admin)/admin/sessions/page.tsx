import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import type { SessionBookingStatus } from "@/generated/prisma/enums";
import { formatDate, formatDateTime } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isPaidSessionBookingEnabled } from "@/lib/env";
import { formatInr, formatUsd } from "@/lib/money";
import { getSessionBookingsForAdmin } from "@/lib/queries/session-bookings";
import { getSessionTypesForAdmin } from "@/lib/queries/session-types";
import { moveSessionTypeAction } from "@/lib/session-type-actions";

export const metadata: Metadata = { title: "Sessions" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

const sessionBookingStatusDisplay: Record<SessionBookingStatus, { label: string; tone: BadgeTone }> = {
  AWAITING_SCHEDULE: { label: "Paid · no time yet", tone: "neutral" },
  SCHEDULED: { label: "Booked", tone: "success" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

export default async function AdminSessionsPage({ searchParams }: PageProps<"/admin/sessions">) {
  await requireAdminOrRedirect();
  const { page, bookingsPage } = await searchParams;
  const pageNumber = pageNumberSchema.parse(page);
  const bookingsPageNumber = pageNumberSchema.parse(bookingsPage);
  const [{ sessionTypes, totalSessionTypeCount, pageCount }, bookings] = await Promise.all([
    getSessionTypesForAdmin(pageNumber),
    getSessionBookingsForAdmin(bookingsPageNumber),
  ]);

  return (
    <>
      <AdminPageHeading
        title="Sessions"
        description="Paid one-to-one sessions. Students pay here first, then pick a time in your Cal.com calendar."
        viewOnSiteHref="/book"
      />

      {!isPaidSessionBookingEnabled && (
        <p className="mb-8 rounded-xl border border-saffron-line bg-saffron-soft px-5 py-4 text-sm text-saffron-ink">
          Paid booking is switched off until Razorpay, NEXT_PUBLIC_CAL_USERNAME and CAL_WEBHOOK_SECRET are set.
          Until then the home page shows your plain Cal.com calendar.
        </p>
      )}

      <ButtonLink href="/admin/sessions/new" className="mb-8">
        <Plus size={18} aria-hidden /> New session
      </ButtonLink>

      {totalSessionTypeCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          No sessions yet. Create one for each kind of session you offer, then publish it.
        </p>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {sessionTypes.map((sessionType, index) => (
            <li
              key={sessionType.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/sessions/${sessionType.id}`}
                    className="text-lg font-semibold text-ink hover:text-saffron-ink"
                  >
                    {sessionType.title}
                  </Link>
                  <Badge tone={sessionType.isPublished ? "success" : "neutral"}>
                    {sessionType.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>
                <p className="mt-1 break-all text-sm text-muted">
                  {sessionType.durationMinutes} min · {formatInr(sessionType.priceInPaise)} ·{" "}
                  {formatUsd(sessionType.priceInCents)} · Cal.com: {sessionType.calEventSlug}
                </p>
              </div>
              <div className="flex gap-2">
                <ActionButton
                  action={moveSessionTypeAction.bind(null, sessionType.id, "up")}
                  ariaLabel={`Move ${sessionType.title} up`}
                  className={index === 0 && pageNumber === 1 ? "invisible" : undefined}
                >
                  <ChevronUp size={18} aria-hidden />
                </ActionButton>
                <ActionButton
                  action={moveSessionTypeAction.bind(null, sessionType.id, "down")}
                  ariaLabel={`Move ${sessionType.title} down`}
                  className={
                    index === sessionTypes.length - 1 && pageNumber === pageCount ? "invisible" : undefined
                  }
                >
                  <ChevronDown size={18} aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      {pageCount > 1 && (
        <nav aria-label="Session pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={`/admin/sessions?page=${pageNumber - 1}`} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={`/admin/sessions?page=${pageNumber + 1}`} className="font-semibold text-saffron-ink">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <section aria-labelledby="paid-sessions-heading" className="mt-16">
        <h2 id="paid-sessions-heading" className="mb-2 text-xl font-semibold text-ink">
          Paid sessions
        </h2>
        <p className="mb-6 max-w-prose text-sm text-muted">
          Every session a student has paid for, newest first. The time, video link and any changes are in Cal.com.
        </p>
        {bookings.totalSessionBookingCount === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
            No paid sessions yet.
          </p>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {bookings.sessionBookings.map((sessionBooking) => {
              const status = sessionBookingStatusDisplay[sessionBooking.status];
              return (
                <li
                  key={sessionBooking.id}
                  className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{sessionBooking.sessionType.title}</p>
                    <p className="mt-1 break-all text-sm text-muted">
                      <Link href={`/admin/students/${sessionBooking.user.id}`} className="hover:text-ink">
                        {sessionBooking.user.name || sessionBooking.user.email}
                      </Link>{" "}
                      · paid {formatDate(sessionBooking.createdAt)}
                      {sessionBooking.startsAt && ` · ${formatDateTime(sessionBooking.startsAt)}`}
                    </p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}

        {bookings.pageCount > 1 && (
          <nav aria-label="Paid session pages" className="mt-6 flex items-center justify-between text-sm">
            {bookingsPageNumber > 1 ? (
              <Link
                href={`/admin/sessions?bookingsPage=${bookingsPageNumber - 1}`}
                className="font-semibold text-saffron-ink"
              >
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted">
              Page {bookingsPageNumber} of {bookings.pageCount}
            </span>
            {bookingsPageNumber < bookings.pageCount ? (
              <Link
                href={`/admin/sessions?bookingsPage=${bookingsPageNumber + 1}`}
                className="font-semibold text-saffron-ink"
              >
                Next →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
    </>
  );
}
