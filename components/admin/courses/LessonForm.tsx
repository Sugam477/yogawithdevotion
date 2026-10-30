"use client";

import { useActionState, useRef } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { saveLessonAction } from "@/lib/course-actions";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type LessonFormValues = {
  title: string;
  description: string;
  durationMinutes: string;
  isPreview: boolean;
};

type LessonFormProps = {
  courseId: string;
  /** Null when adding a lesson. */
  lessonId: string | null;
  initialValues: LessonFormValues;
};

const initialFormState: AdminFormState = {};

export function LessonForm({ courseId, lessonId, initialValues }: LessonFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    saveLessonAction.bind(null, courseId, lessonId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const submittedValues = formState.submittedValues;

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <TextField
        label="Title"
        name="title"
        defaultValue={submittedValues?.title ?? initialValues.title}
        errorMessages={formState.fieldErrors?.title}
      />
      <TextAreaField
        label="Description (optional)"
        name="description"
        defaultValue={submittedValues?.description ?? initialValues.description}
        errorMessages={formState.fieldErrors?.description}
      />
      <TextField
        label="Length in minutes"
        name="durationMinutes"
        inputMode="numeric"
        hint="Filled in automatically once video uploads to Bunny are connected."
        defaultValue={submittedValues?.durationMinutes ?? initialValues.durationMinutes}
        errorMessages={formState.fieldErrors?.durationMinutes}
        className="max-w-48"
      />
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="isPreview"
          defaultChecked={submittedValues ? submittedValues.isPreview === "on" : initialValues.isPreview}
          className="mt-1 size-5 accent-saffron"
        />
        <span>
          <span className="block font-semibold text-ink">Free preview</span>
          <span className="block text-sm text-muted">
            Anyone can watch this lesson, even without buying the course.
          </span>
        </span>
      </label>

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Lesson saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : lessonId === null ? "Add lesson" : "Save lesson"}
        </Button>
      </div>
    </form>
  );
}
