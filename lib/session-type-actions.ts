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
  SESSION_TYPES_CACHE_TAG,
  countSessionTypePurchases,
  createSessionType,
  deleteSessionType,
  getSessionTypeForAdmin,
  hasSessionTypeWithCalEventSlug,
  hasSessionTypeWithSlug,
  moveSessionType,
  setSessionTypePublished,
  updateSessionType,
} from "@/lib/queries/session-types";
import { moveDirectionSchema, recordIdSchema } from "@/lib/validations/course";
import { sessionTypeFormSchema } from "@/lib/validations/session-type";

/*
 * Every action here is a public endpoint, and bound ids arrive from the
 * browser, so each one authorises and validates before touching anything:
 * authorise → validate → act → expire caches (CONVENTIONS.md §3).
 */

const SESSION_TYPE_FIELD_NAMES = [
  "title",
  "slug",
  "description",
  "durationMinutes",
  "priceInr",
  "priceUsd",
  "calEventSlug",
] as const;

function expireSessionTypeCaches() {
  updateTag(SESSION_TYPES_CACHE_TAG);
  refresh();
}

export async function saveSessionTypeAction(
  sessionTypeId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const existingSessionType =
    sessionTypeId === null ? null : await getSessionTypeForAdmin(recordIdSchema.parse(sessionTypeId));
  if (sessionTypeId !== null && !existingSessionType) {
    return { errorMessage: "That session no longer exists." };
  }

  const submittedValues = readTextFields(formData, SESSION_TYPE_FIELD_NAMES);
  const parsedSessionType = sessionTypeFormSchema.safeParse(submittedValues);
  if (!parsedSessionType.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedSessionType.error).fieldErrors,
      submittedValues,
    };
  }
  const fields = parsedSessionType.data;

  if (await hasSessionTypeWithSlug(fields.slug, existingSessionType?.id)) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { slug: ["Another session already uses this name."] },
      submittedValues,
    };
  }
  if (await hasSessionTypeWithCalEventSlug(fields.calEventSlug, existingSessionType?.id)) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { calEventSlug: ["Another session is already linked to this Cal.com event."] },
      submittedValues,
    };
  }

  if (existingSessionType === null) {
    const createdSessionType = await createSessionType(fields);
    updateTag(SESSION_TYPES_CACHE_TAG);
    redirect(`/admin/sessions/${createdSessionType.id}`);
  }

  await updateSessionType(existingSessionType.id, fields);
  expireSessionTypeCaches();
  return { status: "saved", submittedValues };
}

export async function setSessionTypePublishedAction(
  sessionTypeId: string,
  shouldPublish: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const sessionType = await getSessionTypeForAdmin(recordIdSchema.parse(sessionTypeId));
  if (!sessionType) return { errorMessage: "That session no longer exists." };

  await setSessionTypePublished(sessionType.id, shouldPublish);
  expireSessionTypeCaches();
  return {};
}

export async function moveSessionTypeAction(sessionTypeId: string, direction: string): Promise<ActionResult> {
  await requireAdmin();
  await moveSessionType(recordIdSchema.parse(sessionTypeId), moveDirectionSchema.parse(direction));
  expireSessionTypeCaches();
  return {};
}

export async function deleteSessionTypeAction(sessionTypeId: string): Promise<ActionResult> {
  await requireAdmin();
  const sessionType = await getSessionTypeForAdmin(recordIdSchema.parse(sessionTypeId));
  if (!sessionType) return { errorMessage: "That session no longer exists." };

  // Purchases are financial records, and paid sessions still need their details.
  if ((await countSessionTypePurchases(sessionType.id)) > 0) {
    return { errorMessage: "Students have paid for this session, so it can't be deleted. Unpublish it instead." };
  }

  await deleteSessionType(sessionType.id);
  updateTag(SESSION_TYPES_CACHE_TAG);
  redirect("/admin/sessions");
}
