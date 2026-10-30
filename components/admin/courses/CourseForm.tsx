"use client";

import { useActionState, useRef, useState } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { MediaField } from "@/components/admin/MediaField";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { saveCourseAction } from "@/lib/course-actions";
import { createSlugFromTitle } from "@/lib/slug";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type CourseFormValues = {
  title: string;
  slug: string;
  description: string;
  priceInr: string;
  priceUsd: string;
  compareAtInr: string;
  compareAtUsd: string;
  thumbnailUrl: string;
  thumbnailFraming: string;
};

type CourseFormProps = {
  /** Null when creating a course. */
  courseId: string | null;
  initialValues: CourseFormValues;
  isUploadEnabled: boolean;
};

const initialFormState: AdminFormState = {};

export function CourseForm({ courseId, initialValues, isUploadEnabled }: CourseFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    saveCourseAction.bind(null, courseId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialValues.thumbnailUrl);
  const [thumbnailFraming, setThumbnailFraming] = useState(initialValues.thumbnailFraming);
  const slugInputRef = useRef<HTMLInputElement>(null);
  const isNewCourse = courseId === null;

  function getValue(fieldName: keyof CourseFormValues) {
    return formState.submittedValues?.[fieldName] ?? initialValues[fieldName];
  }

  function getErrors(fieldName: keyof CourseFormValues) {
    return formState.fieldErrors?.[fieldName];
  }

  // A new course gets its web address name from the title, unless one was typed.
  function handleTitleBlur(title: string) {
    if (isNewCourse && slugInputRef.current && slugInputRef.current.value === "") {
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
        hint="Becomes the course link: /courses/morning-mobility. Changing it later breaks shared links."
        defaultValue={getValue("slug")}
        errorMessages={getErrors("slug")}
      />
      <TextAreaField
        label="Description"
        name="description"
        rows={6}
        defaultValue={getValue("description")}
        errorMessages={getErrors("description")}
      />

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-semibold text-ink">Price</legend>
        <TextField
          label="Price in India (₹)"
          name="priceInr"
          inputMode="decimal"
          hint="e.g. 1499"
          defaultValue={getValue("priceInr")}
          errorMessages={getErrors("priceInr")}
        />
        <TextField
          label="Price abroad ($)"
          name="priceUsd"
          inputMode="decimal"
          hint="e.g. 19"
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

      <MediaField
        label="Thumbnail"
        name="thumbnailUrlPicker"
        kind="image"
        hint="A landscape image, 16:9 works best. JPG, PNG or WebP, under 10 MB."
        value={thumbnailUrl}
        onChange={setThumbnailUrl}
        framing={{ value: thumbnailFraming, onChange: setThumbnailFraming, previews: [{ label: "Course card and page", aspectClassName: "aspect-video" }] }}
        isUploadEnabled={isUploadEnabled}
        errorMessages={getErrors("thumbnailUrl")}
      />
      <input type="hidden" name="thumbnailUrl" value={thumbnailUrl} />
      <input type="hidden" name="thumbnailFraming" value={thumbnailFraming} />

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Course saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : isNewCourse ? "Create course" : "Save course"}
        </Button>
      </div>
    </form>
  );
}
