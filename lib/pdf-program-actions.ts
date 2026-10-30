"use server";

import { randomUUID } from "node:crypto";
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
import { isPrivateFileStorageEnabled } from "@/lib/env";
import {
  PDF_PROGRAMS_CACHE_TAG,
  countPdfProgramPurchases,
  createPdfProgram,
  deletePdfProgram,
  getPdfProgramForAdmin,
  hasPdfProgramWithSlug,
  movePdfProgram,
  setPdfProgramPublished,
  updatePdfProgram,
} from "@/lib/queries/pdf-programs";
import { createPrivateFileUploadUrl, getPrivateFileSize } from "@/lib/storage";
import { moveDirectionSchema, recordIdSchema } from "@/lib/validations/course";
import {
  PDF_STORAGE_FOLDER,
  pdfProgramFormSchema,
  pdfUploadRequestSchema,
} from "@/lib/validations/pdf-program";

/*
 * Every action here is a public endpoint, and bound ids arrive from the
 * browser, so each one authorises and validates before touching anything:
 * authorise → validate → act → expire caches (CONVENTIONS.md §3).
 */

export type CreatePdfUploadResult =
  | { status: "ready"; uploadUrl: string; storageKey: string }
  | { status: "rejected"; message: string };

const PDF_PROGRAM_FIELD_NAMES = [
  "title",
  "slug",
  "description",
  "priceInr",
  "priceUsd",
  "compareAtInr",
  "compareAtUsd",
  "coverImageUrl",
  "coverImageFraming",
  "fileStorageKey",
] as const;

function expirePdfProgramCaches() {
  updateTag(PDF_PROGRAMS_CACHE_TAG);
  refresh();
}

/** Step one of a PDF upload: a short-lived URL into the private bucket. The file never passes through here. */
export async function createPdfUploadAction(request: unknown): Promise<CreatePdfUploadResult> {
  await requireAdmin();
  if (!isPrivateFileStorageEnabled) {
    return { status: "rejected", message: "PDF uploads aren't set up yet." };
  }

  const parsedRequest = pdfUploadRequestSchema.safeParse(request);
  if (!parsedRequest.success) {
    return { status: "rejected", message: parsedRequest.error.issues[0].message };
  }

  const storageKey = `${PDF_STORAGE_FOLDER}/${randomUUID()}.pdf`;
  return {
    status: "ready",
    uploadUrl: await createPrivateFileUploadUrl({ storageKey, ...parsedRequest.data }),
    storageKey,
  };
}

export async function savePdfProgramAction(
  pdfProgramId: string | null,
  _previousState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const existingPdfProgram =
    pdfProgramId === null ? null : await getPdfProgramForAdmin(recordIdSchema.parse(pdfProgramId));
  if (pdfProgramId !== null && !existingPdfProgram) {
    return { errorMessage: "That PDF program no longer exists." };
  }

  const submittedValues = readTextFields(formData, PDF_PROGRAM_FIELD_NAMES);
  const parsedPdfProgram = pdfProgramFormSchema.safeParse(submittedValues);
  if (!parsedPdfProgram.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedPdfProgram.error).fieldErrors,
      submittedValues,
    };
  }
  const fields = parsedPdfProgram.data;

  if (await hasPdfProgramWithSlug(fields.slug, existingPdfProgram?.id)) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { slug: ["Another PDF program already uses this web address name."] },
      submittedValues,
    };
  }

  if (existingPdfProgram && fields.fileStorageKey === null && (await countPdfProgramPurchases(existingPdfProgram.id)) > 0) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { fileStorageKey: ["Students have bought this program, so it must keep a PDF. Replace it instead."] },
      submittedValues,
    };
  }

  if (existingPdfProgram?.isPublished && fields.fileStorageKey === null) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { fileStorageKey: ["A published program needs its PDF. Unpublish it first."] },
      submittedValues,
    };
  }

  // A new file is checked in storage, so a half-finished upload is never saved as done.
  let fileSizeInBytes = existingPdfProgram?.fileSizeInBytes ?? null;
  if (fields.fileStorageKey === null) {
    fileSizeInBytes = null;
  } else if (fields.fileStorageKey !== existingPdfProgram?.fileStorageKey) {
    fileSizeInBytes = await getPrivateFileSize(fields.fileStorageKey);
    if (fileSizeInBytes === null) {
      return {
        errorMessage: INVALID_FORM_MESSAGE,
        fieldErrors: { fileStorageKey: ["The upload didn't finish. Upload the PDF again."] },
        submittedValues,
      };
    }
  }

  if (existingPdfProgram === null) {
    const createdPdfProgram = await createPdfProgram({ ...fields, fileSizeInBytes });
    updateTag(PDF_PROGRAMS_CACHE_TAG);
    redirect(`/admin/pdf-programs/${createdPdfProgram.id}`);
  }

  await updatePdfProgram(existingPdfProgram.id, { ...fields, fileSizeInBytes });
  expirePdfProgramCaches();
  return { status: "saved", submittedValues };
}

export async function setPdfProgramPublishedAction(
  pdfProgramId: string,
  shouldPublish: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const pdfProgram = await getPdfProgramForAdmin(recordIdSchema.parse(pdfProgramId));
  if (!pdfProgram) return { errorMessage: "That PDF program no longer exists." };

  if (shouldPublish && !pdfProgram.fileStorageKey) {
    return { errorMessage: "Upload the PDF before publishing." };
  }

  await setPdfProgramPublished(pdfProgram.id, shouldPublish);
  expirePdfProgramCaches();
  return {};
}

export async function movePdfProgramAction(
  pdfProgramId: string,
  direction: string,
): Promise<ActionResult> {
  await requireAdmin();
  await movePdfProgram(recordIdSchema.parse(pdfProgramId), moveDirectionSchema.parse(direction));
  expirePdfProgramCaches();
  return {};
}

export async function deletePdfProgramAction(pdfProgramId: string): Promise<ActionResult> {
  await requireAdmin();
  const pdfProgram = await getPdfProgramForAdmin(recordIdSchema.parse(pdfProgramId));
  if (!pdfProgram) return { errorMessage: "That PDF program no longer exists." };

  // Purchases are financial records, and buyers keep their download.
  if ((await countPdfProgramPurchases(pdfProgram.id)) > 0) {
    return { errorMessage: "Students have bought this program, so it can't be deleted. Unpublish it instead." };
  }

  await deletePdfProgram(pdfProgram.id);
  updateTag(PDF_PROGRAMS_CACHE_TAG);
  redirect("/admin/pdf-programs");
}
