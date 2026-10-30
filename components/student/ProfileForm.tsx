"use client";

import { useActionState, useRef } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { saveProfileAction, type AccountFormState } from "@/lib/account-actions";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

type ProfileFormProps = {
  email: string;
  initialValues: { name: string; whatsapp: string };
};

const initialFormState: AccountFormState = {};

export function ProfileForm({ email, initialValues }: ProfileFormProps) {
  const [formState, submitAction, isPending] = useActionState(saveProfileAction, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <TextField label="Email" name="email" type="email" value={email} readOnly disabled hint="Your sign-in email can't be changed here." />
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={formState.submittedValues?.name ?? initialValues.name}
        errorMessages={formState.fieldErrors?.name}
      />
      <TextField
        label="WhatsApp number (optional)"
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        hint="With the country code, e.g. 919812345678. Only used to message you about your classes."
        defaultValue={formState.submittedValues?.whatsapp ?? initialValues.whatsapp}
        errorMessages={formState.fieldErrors?.whatsapp}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Details saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : "Save details"}
        </Button>
      </div>
    </form>
  );
}
