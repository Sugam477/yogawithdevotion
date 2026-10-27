import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { EventForm } from "@/components/admin/events/EventForm";
import { emptyEventFormValues } from "@/components/admin/events/event-form-values";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "New event" };

export default async function NewEventPage() {
  await requireAdminOrRedirect();

  return (
    <>
      <Link href="/admin/schedule" className="mb-6 inline-block text-sm font-semibold text-saffron-ink">
        ← Schedule
      </Link>
      <AdminPageHeading
        title="New event"
        description="It starts as a draft. Publish it when it's ready to appear on the home page."
      />
      <EventForm eventId={null} initialValues={emptyEventFormValues} isUploadEnabled={isMediaUploadEnabled} />
    </>
  );
}
