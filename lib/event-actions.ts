"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  INVALID_FORM_MESSAGE,
  readTextFields,
  type ActionResult,
  type AdminFormState,
} from "@/lib/admin-forms";
import { requireAdmin } from "@/lib/entitlements";
import {
  EVENTS_CACHE_TAG,
  createEvent,
  deleteEvent,
  getEventForAdmin,
  setEventPublished,
  updateEvent,
} from "@/lib/queries/events";
import { recordIdSchema } from "@/lib/validations/course";
import { eventFormSchema } from "@/lib/validations/event";

/*
 * Every action here is a public endpoint, and bound ids arrive from the
 * browser, so each one authorises and validates before touching anything:
 * authorise → validate → act → expire caches (CONVENTIONS.md §3).
 */

const EVENT_FIELD_NAMES = [
  "kind",
  "title",
  "description",
  "startsAt",
  "endsAt",
  "location",
  "priceInr",
  "priceUsd",
  "registrationUrl",
  "imageUrl",
  "imageFraming",
] as const;

function expireEventCaches() {
  updateTag(EVENTS_CACHE_TAG);
  refresh();
}

export async function saveEventAction(
  eventId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const existingEvent = eventId === null ? null : await getEventForAdmin(recordIdSchema.parse(eventId));
  if (eventId !== null && !existingEvent) return { errorMessage: "That event no longer exists." };

  const submittedValues = {
    ...readTextFields(formData, EVENT_FIELD_NAMES),
    isOnline: formData.get("isOnline") === "on" ? "on" : "",
  };
  const parsedEvent = eventFormSchema.safeParse({
    ...submittedValues,
    isOnline: submittedValues.isOnline || undefined,
  });
  if (!parsedEvent.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedEvent.error).fieldErrors,
      submittedValues,
    };
  }

  if (existingEvent === null) {
    const createdEvent = await createEvent(parsedEvent.data);
    updateTag(EVENTS_CACHE_TAG);
    redirect(`/admin/schedule/${createdEvent.id}`);
  }

  await updateEvent(existingEvent.id, parsedEvent.data);
  expireEventCaches();
  return { status: "saved", submittedValues };
}

export async function setEventPublishedAction(
  eventId: string,
  shouldPublish: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const event = await getEventForAdmin(recordIdSchema.parse(eventId));
  if (!event) return { errorMessage: "That event no longer exists." };

  await setEventPublished(event.id, shouldPublish);
  expireEventCaches();
  return {};
}

export async function deleteEventAction(eventId: string): Promise<ActionResult> {
  await requireAdmin();
  const event = await getEventForAdmin(recordIdSchema.parse(eventId));
  if (!event) return { errorMessage: "That event no longer exists." };

  await deleteEvent(event.id);
  updateTag(EVENTS_CACHE_TAG);
  redirect("/admin/schedule");
}
