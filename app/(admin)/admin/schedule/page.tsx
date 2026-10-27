import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { joinClassNames } from "@/lib/class-names";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { eventKindLabels, formatEventDates } from "@/lib/events";
import { getEventsForAdmin } from "@/lib/queries/events";
import { eventListViewSchema, type EventListView } from "@/lib/validations/event";

export const metadata: Metadata = { title: "Schedule" };

const pageNumberSchema = z.coerce.number().int().min(1).catch(1);

const viewLabels: Record<EventListView, string> = { upcoming: "Upcoming", past: "Past" };

function getSchedulePageHref(view: EventListView, pageNumber: number) {
  const searchParams = new URLSearchParams();
  if (view !== "upcoming") searchParams.set("view", view);
  if (pageNumber > 1) searchParams.set("page", String(pageNumber));
  const query = searchParams.toString();
  return query ? `/admin/schedule?${query}` : "/admin/schedule";
}

export default async function AdminSchedulePage({ searchParams }: PageProps<"/admin/schedule">) {
  await requireAdminOrRedirect();
  const resolvedSearchParams = await searchParams;
  const view = eventListViewSchema.parse(resolvedSearchParams.view);
  const pageNumber = pageNumberSchema.parse(resolvedSearchParams.page);
  const { events, totalEventCount, pageCount } = await getEventsForAdmin(view, pageNumber);

  return (
    <>
      <AdminPageHeading
        title="Schedule"
        description="Workshops, retreats and live classes. Published upcoming events appear on the home page."
        viewOnSiteHref="/#upcoming"
      />
      <ButtonLink href="/admin/schedule/new" className="mb-8">
        <Plus size={18} aria-hidden /> New event
      </ButtonLink>

      <nav aria-label="Which events" className="mb-6 flex gap-2">
        {(Object.keys(viewLabels) as EventListView[]).map((viewOption) => (
          <Link
            key={viewOption}
            href={getSchedulePageHref(viewOption, 1)}
            aria-current={view === viewOption ? "page" : undefined}
            className={joinClassNames(
              "flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron",
              view === viewOption
                ? "bg-saffron-soft text-saffron-ink"
                : "text-muted hover:bg-sand hover:text-ink",
            )}
          >
            {viewLabels[viewOption]}
          </Link>
        ))}
      </nav>

      {totalEventCount === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-muted">
          {view === "upcoming"
            ? "Nothing scheduled. Add your next workshop, retreat or class."
            : "No past events yet."}
        </p>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {events.map((event) => (
            <li key={event.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/schedule/${event.id}`}
                  className="text-lg font-semibold text-ink hover:text-saffron-ink"
                >
                  {event.title}
                </Link>
                <Badge tone={event.isPublished ? "success" : "neutral"}>
                  {event.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted">
                {eventKindLabels[event.kind]} · {formatEventDates(event.startsAt, event.endsAt)}
              </p>
              <p className="mt-0.5 text-sm text-faint">
                {event.isOnline ? `Online · ${event.location}` : event.location}
              </p>
            </li>
          ))}
        </ol>
      )}

      {pageCount > 1 && (
        <nav aria-label="Event pages" className="mt-6 flex items-center justify-between text-sm">
          {pageNumber > 1 ? (
            <Link href={getSchedulePageHref(view, pageNumber - 1)} className="font-semibold text-saffron-ink">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {pageNumber} of {pageCount}
          </span>
          {pageNumber < pageCount ? (
            <Link href={getSchedulePageHref(view, pageNumber + 1)} className="font-semibold text-saffron-ink">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
