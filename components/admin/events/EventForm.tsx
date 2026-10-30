"use client";

import { useActionState, useRef, useState } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { MediaField } from "@/components/admin/MediaField";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { saveEventAction } from "@/lib/event-actions";
import { EVENT_KINDS, eventKindLabels } from "@/lib/events";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type EventFormValues = {
  kind: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  isOnline: boolean;
  location: string;
  priceInr: string;
  priceUsd: string;
  registrationUrl: string;
  imageUrl: string;
  imageFraming: string;
};

type EventFormProps = {
  /** Null when creating an event. */
  eventId: string | null;
  initialValues: EventFormValues;
  isUploadEnabled: boolean;
};

const kindOptions = EVENT_KINDS.map((kind) => ({ value: kind, label: eventKindLabels[kind] }));

const initialFormState: AdminFormState = {};

export function EventForm({ eventId, initialValues, isUploadEnabled }: EventFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    saveEventAction.bind(null, eventId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const [imageUrl, setImageUrl] = useState(initialValues.imageUrl);
  const [imageFraming, setImageFraming] = useState(initialValues.imageFraming);
  const submittedValues = formState.submittedValues;

  function getValue(fieldName: Exclude<keyof EventFormValues, "isOnline">) {
    return submittedValues?.[fieldName] ?? initialValues[fieldName];
  }

  function getErrors(fieldName: keyof EventFormValues) {
    return formState.fieldErrors?.[fieldName];
  }

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <SelectField
        label="Kind"
        name="kind"
        options={kindOptions}
        defaultValue={getValue("kind")}
        errorMessages={getErrors("kind")}
        className="max-w-64"
      />
      <TextField
        label="Title"
        name="title"
        defaultValue={getValue("title")}
        errorMessages={getErrors("title")}
      />
      <TextAreaField
        label="Description"
        name="description"
        hint="Two or three sentences: what you'll do and who it's for."
        defaultValue={getValue("description")}
        errorMessages={getErrors("description")}
      />

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-1 text-lg font-semibold text-ink">When</legend>
        <p className="text-sm text-muted sm:col-span-2">
          In India time (IST). Students abroad see it labelled as IST.
        </p>
        <TextField
          label="Starts"
          name="startsAt"
          type="datetime-local"
          defaultValue={getValue("startsAt")}
          errorMessages={getErrors("startsAt")}
        />
        <TextField
          label="Ends"
          name="endsAt"
          type="datetime-local"
          defaultValue={getValue("endsAt")}
          errorMessages={getErrors("endsAt")}
        />
      </fieldset>

      <fieldset className="flex flex-col gap-6">
        <legend className="mb-4 text-lg font-semibold text-ink">Where</legend>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="isOnline"
            defaultChecked={submittedValues ? submittedValues.isOnline === "on" : initialValues.isOnline}
            className="mt-1 size-5 accent-saffron"
          />
          <span>
            <span className="block font-semibold text-ink">Online</span>
            <span className="block text-sm text-muted">Students join from home.</span>
          </span>
        </label>
        <TextField
          label="Venue or platform"
          name="location"
          hint="e.g. “Zoom”, or the venue name and city."
          defaultValue={getValue("location")}
          errorMessages={getErrors("location")}
        />
      </fieldset>

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-1 text-lg font-semibold text-ink">Price</legend>
        <p className="text-sm text-muted sm:col-span-2">
          Leave both empty to show no price — for free events, or when it depends.
        </p>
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
          hint="e.g. 20"
          defaultValue={getValue("priceUsd")}
          errorMessages={getErrors("priceUsd")}
        />
      </fieldset>

      <TextField
        label="Registration link (optional)"
        name="registrationUrl"
        type="url"
        inputMode="url"
        hint="A Cal.com, Google Form or payment link. Empty sends people to your contact details."
        defaultValue={getValue("registrationUrl")}
        errorMessages={getErrors("registrationUrl")}
      />

      <MediaField
        label="Image (optional)"
        name="imageUrlPicker"
        kind="image"
        hint="Any photo works — choose below how it sits in the card. JPG, PNG or WebP, under 10 MB."
        value={imageUrl}
        onChange={setImageUrl}
        framing={{ value: imageFraming, onChange: setImageFraming, previews: [{ label: "Event card", aspectClassName: "aspect-[4/3]" }] }}
        isUploadEnabled={isUploadEnabled}
        errorMessages={getErrors("imageUrl")}
      />
      <input type="hidden" name="imageUrl" value={imageUrl} />
      <input type="hidden" name="imageFraming" value={imageFraming} />

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Event saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : eventId === null ? "Create event" : "Save event"}
        </Button>
      </div>
    </form>
  );
}
