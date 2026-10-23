import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/ActionButton";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { EventForm } from "@/components/admin/events/EventForm";
import { toEventFormValues } from "@/components/admin/events/event-form-values";
import { Badge } from "@/components/ui/Badge";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import { deleteEventAction, setEventPublishedAction } from "@/lib/event-actions";
import { getEventForAdmin } from "@/lib/queries/events";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: PageProps<"/admin/schedule/[eventId]">) {
  await requireAdminOrRedirect();
  const parsedEventId = recordIdSchema.safeParse((await params).eventId);
  if (!parsedEventId.success) notFound();
  const event = await getEventForAdmin(parsedEventId.data);
  if (!event) notFound();

  return (
    <>
      <Link href="/admin/schedule" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← Schedule
      </Link>
      <AdminPageHeading
        title={event.title}
        description={
          event.isPublished
            ? "Published — shown on the home page until it ends."
            : "Draft — only you can see this event."
        }
        viewOnSiteHref={event.isPublished ? "/#upcoming" : undefined}
      />

      <div className="mb-12 flex flex-wrap items-start gap-3">
        <Badge tone={event.isPublished ? "success" : "neutral"} className="mt-3">
          {event.isPublished ? "Published" : "Draft"}
        </Badge>
        <ActionButton
          action={setEventPublishedAction.bind(null, event.id, !event.isPublished)}
          variant={event.isPublished ? "outline" : "secondary"}
        >
          {event.isPublished ? "Unpublish" : "Publish"}
        </ActionButton>
      </div>

      <section aria-labelledby="event-details-heading" className="mb-16">
        <h2 id="event-details-heading" className="mb-6 text-xl font-semibold text-ink">
          Details
        </h2>
        <EventForm
          eventId={event.id}
          initialValues={toEventFormValues(event)}
          isUploadEnabled={isMediaUploadEnabled}
        />
      </section>

      <section aria-labelledby="danger-heading" className="rounded-xl border border-danger/40 p-6">
        <h2 id="danger-heading" className="text-lg font-semibold text-ink">
          Delete this event
        </h2>
        <p className="mb-5 mt-2 max-w-prose text-sm text-muted">
          Removes it for good. To hide it but keep it for later, unpublish it instead.
        </p>
        <ActionButton
          action={deleteEventAction.bind(null, event.id)}
          confirmMessage={`Delete “${event.title}”? This can't be undone.`}
        >
          Delete event
        </ActionButton>
      </section>
    </>
  );
}
