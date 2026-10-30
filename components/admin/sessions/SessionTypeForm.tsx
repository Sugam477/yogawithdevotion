"use client";

import { useActionState, useRef } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { saveSessionTypeAction } from "@/lib/session-type-actions";
import { createSlugFromTitle } from "@/lib/slug";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type SessionTypeFormValues = {
  title: string;
  slug: string;
  description: string;
  durationMinutes: string;
  priceInr: string;
  priceUsd: string;
  calEventSlug: string;
};

type SessionTypeFormProps = {
  /** Null when creating a session. */
  sessionTypeId: string | null;
  initialValues: SessionTypeFormValues;
  /** Shown in the Cal.com hint, e.g. "cal.com/shradha/". */
  calProfileUrl: string | null;
};

const initialFormState: AdminFormState = {};

export function SessionTypeForm({ sessionTypeId, initialValues, calProfileUrl }: SessionTypeFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    saveSessionTypeAction.bind(null, sessionTypeId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const slugInputRef = useRef<HTMLInputElement>(null);
  const isNewSessionType = sessionTypeId === null;

  function getValue(fieldName: keyof SessionTypeFormValues) {
    return formState.submittedValues?.[fieldName] ?? initialValues[fieldName];
  }

  function getErrors(fieldName: keyof SessionTypeFormValues) {
    return formState.fieldErrors?.[fieldName];
  }

  // A new session gets its internal name from the title, unless one was typed.
  function handleTitleBlur(title: string) {
    if (isNewSessionType && slugInputRef.current && slugInputRef.current.value === "") {
      slugInputRef.current.value = createSlugFromTitle(title);
    }
  }

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <TextField
        label="Title"
        name="title"
        hint="e.g. Sound healing session"
        defaultValue={getValue("title")}
        onBlur={(event) => handleTitleBlur(event.target.value)}
        errorMessages={getErrors("title")}
      />
      <TextField
        ref={slugInputRef}
        label="Internal name"
        name="slug"
        hint="Lowercase words and hyphens, e.g. sound-healing. Only used inside the website."
        defaultValue={getValue("slug")}
        errorMessages={getErrors("slug")}
      />
      <TextAreaField
        label="Description"
        name="description"
        rows={4}
        hint="One or two sentences: what happens in the session and who it's for."
        defaultValue={getValue("description")}
        errorMessages={getErrors("description")}
      />
      <TextField
        label="Length in minutes"
        name="durationMinutes"
        inputMode="numeric"
        hint="Match the length of the Cal.com event."
        defaultValue={getValue("durationMinutes")}
        errorMessages={getErrors("durationMinutes")}
        className="max-w-48"
      />

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-semibold text-ink">Price</legend>
        <TextField
          label="Price in India (₹)"
          name="priceInr"
          inputMode="decimal"
          hint="e.g. 1500"
          defaultValue={getValue("priceInr")}
          errorMessages={getErrors("priceInr")}
        />
        <TextField
          label="Price abroad ($)"
          name="priceUsd"
          inputMode="decimal"
          hint="e.g. 25"
          defaultValue={getValue("priceUsd")}
          errorMessages={getErrors("priceUsd")}
        />
      </fieldset>

      <TextField
        label="Cal.com event link name"
        name="calEventSlug"
        hint={`The last part of the event's link in Cal.com${calProfileUrl ? `: ${calProfileUrl}sound-healing` : ""}. Mark that event as hidden in Cal.com, so it can only be booked after paying here.`}
        defaultValue={getValue("calEventSlug")}
        errorMessages={getErrors("calEventSlug")}
      />

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Session saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : isNewSessionType ? "Create session" : "Save session"}
        </Button>
      </div>
    </form>
  );
}
