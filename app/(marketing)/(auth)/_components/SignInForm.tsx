"use client";

import { useActionState } from "react";
import { AuthFormMessage } from "@/app/(marketing)/(auth)/_components/AuthFormMessage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { signInWithPassword, type AuthFormState } from "@/lib/auth-actions";

const initialFormState: AuthFormState = {};

type SignInFormProps = {
  callbackUrl?: string;
};

export function SignInForm({ callbackUrl }: SignInFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    signInWithPassword,
    initialFormState,
  );

  return (
    <form action={submitAction} noValidate className="flex flex-col gap-5">
      <AuthFormMessage message={formState.errorMessage} />
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={formState.submittedValues?.email}
        errorMessages={formState.fieldErrors?.email}
      />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="current-password"
        required
        errorMessages={formState.fieldErrors?.password}
      />
      <Button type="submit" isLoading={isPending} className="mt-2 w-full">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
