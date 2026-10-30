"use client";

import { useActionState } from "react";
import { AuthFormMessage } from "@/app/(marketing)/(auth)/_components/AuthFormMessage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { createAccountWithPassword, type AuthFormState } from "@/lib/auth-actions";

const initialFormState: AuthFormState = {};

type CreateAccountFormProps = {
  /** Where to send the new student afterwards; checked again on the server. */
  callbackUrl?: string;
};

export function CreateAccountForm({ callbackUrl }: CreateAccountFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    createAccountWithPassword,
    initialFormState,
  );

  return (
    <form action={submitAction} noValidate className="flex flex-col gap-5">
      <AuthFormMessage message={formState.errorMessage} />
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <TextField
        label="Your name"
        name="name"
        autoComplete="name"
        required
        defaultValue={formState.submittedValues?.name}
        errorMessages={formState.fieldErrors?.name}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={formState.submittedValues?.email}
        errorMessages={formState.fieldErrors?.email}
      />
      <TextField
        label="WhatsApp number (optional)"
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        hint="With the country code, e.g. 919812345678. Only used to message you about your classes."
        defaultValue={formState.submittedValues?.whatsapp}
        errorMessages={formState.fieldErrors?.whatsapp}
      />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="new-password"
        minLength={8}
        required
        errorMessages={formState.fieldErrors?.password}
      />
      <Button type="submit" isLoading={isPending} className="mt-2 w-full">
        {isPending ? "Creating your account…" : "Create account"}
      </Button>
    </form>
  );
}
