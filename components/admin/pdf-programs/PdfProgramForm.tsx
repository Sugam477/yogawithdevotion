"use client";

import { useActionState, useRef, useState } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { MediaField } from "@/components/admin/MediaField";
import { PdfFileField } from "@/components/admin/PdfFileField";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { savePdfProgramAction } from "@/lib/pdf-program-actions";
import { createSlugFromTitle } from "@/lib/slug";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type PdfProgramFormValues = {
  title: string;
  slug: string;
  description: string;
  priceInr: string;
  priceUsd: string;
  compareAtInr: string;
  compareAtUsd: string;
  coverImageUrl: string;
  coverImageFraming: string;
  fileStorageKey: string;
};

type PdfProgramFormProps = {
  /** Null when creating a program. */
  pdfProgramId: string | null;
  initialValues: PdfProgramFormValues;
  savedFileSizeInBytes: number | null;
  isMediaUploadEnabled: boolean;
  isPdfUploadEnabled: boolean;
};

const initialFormState: AdminFormState = {};

export function PdfProgramForm({
  pdfProgramId,
  initialValues,
  savedFileSizeInBytes,
  isMediaUploadEnabled,
  isPdfUploadEnabled,
}: PdfProgramFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    savePdfProgramAction.bind(null, pdfProgramId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const [coverImageUrl, setCoverImageUrl] = useState(initialValues.coverImageUrl);
  const [coverImageFraming, setCoverImageFraming] = useState(initialValues.coverImageFraming);
  const [fileStorageKey, setFileStorageKey] = useState(initialValues.fileStorageKey);
  const slugInputRef = useRef<HTMLInputElement>(null);
  const isNewPdfProgram = pdfProgramId === null;

  function getValue(fieldName: keyof PdfProgramFormValues) {
    return formState.submittedValues?.[fieldName] ?? initialValues[fieldName];
  }

  function getErrors(fieldName: keyof PdfProgramFormValues) {
    return formState.fieldErrors?.[fieldName];
  }

  // A new program gets its web address name from the title, unless one was typed.
  function handleTitleBlur(title: string) {
    if (isNewPdfProgram && slugInputRef.current && slugInputRef.current.value === "") {
      slugInputRef.current.value = createSlugFromTitle(title);
    }
  }

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <TextField
        label="Title"
        name="title"
        defaultValue={getValue("title")}
        onBlur={(event) => handleTitleBlur(event.target.value)}
        errorMessages={getErrors("title")}
      />
      <TextField
        ref={slugInputRef}
        label="Web address name"
        name="slug"
        hint="Becomes the link: /pdf-programs/21-day-reset. Changing it later breaks shared links."
        defaultValue={getValue("slug")}
        errorMessages={getErrors("slug")}
      />
      <TextAreaField
        label="Description"
        name="description"
        rows={6}
        hint="What's inside and who it's for. The first sentence shows in search results."
        defaultValue={getValue("description")}
        errorMessages={getErrors("description")}
      />

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-semibold text-ink">Price</legend>
        <TextField
          label="Price in India (₹)"
          name="priceInr"
          inputMode="decimal"
          hint="e.g. 499"
          defaultValue={getValue("priceInr")}
          errorMessages={getErrors("priceInr")}
        />
        <TextField
          label="Price abroad ($)"
          name="priceUsd"
          inputMode="decimal"
          hint="e.g. 9"
          defaultValue={getValue("priceUsd")}
          errorMessages={getErrors("priceUsd")}
        />
        <TextField
          label="Original price in India (₹, optional)"
          name="compareAtInr"
          inputMode="decimal"
          hint="Shown crossed out, to show a discount."
          defaultValue={getValue("compareAtInr")}
          errorMessages={getErrors("compareAtInr")}
        />
        <TextField
          label="Original price abroad ($, optional)"
          name="compareAtUsd"
          inputMode="decimal"
          defaultValue={getValue("compareAtUsd")}
          errorMessages={getErrors("compareAtUsd")}
        />
      </fieldset>

      <PdfFileField
        value={fileStorageKey}
        onChange={setFileStorageKey}
        isUploadEnabled={isPdfUploadEnabled}
        savedFile={
          pdfProgramId !== null && initialValues.fileStorageKey
            ? {
                storageKey: initialValues.fileStorageKey,
                sizeInBytes: savedFileSizeInBytes,
                downloadHref: `/api/pdf-programs/${pdfProgramId}/download`,
              }
            : undefined
        }
        errorMessages={getErrors("fileStorageKey")}
      />
      <input type="hidden" name="fileStorageKey" value={fileStorageKey} />

      <MediaField
        label="Cover image"
        name="coverImageUrlPicker"
        kind="image"
        hint="A portrait cover, 3:4 works best. JPG, PNG or WebP, under 10 MB."
        value={coverImageUrl}
        onChange={setCoverImageUrl}
        framing={{ value: coverImageFraming, onChange: setCoverImageFraming, previews: [{ label: "Cover", aspectClassName: "aspect-[3/4]" }] }}
        isUploadEnabled={isMediaUploadEnabled}
        errorMessages={getErrors("coverImageUrl")}
      />
      <input type="hidden" name="coverImageUrl" value={coverImageUrl} />
      <input type="hidden" name="coverImageFraming" value={coverImageFraming} />

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="PDF program saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : isNewPdfProgram ? "Create PDF program" : "Save PDF program"}
        </Button>
      </div>
    </form>
  );
}
