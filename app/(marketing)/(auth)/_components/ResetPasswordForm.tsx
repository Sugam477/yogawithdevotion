"use client";

import { useActionState } from "react";
import { AuthFormMessage } from "@/app/(marketing)/(auth)/_components/AuthFormMessage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { resetPasswordAction, type ResetPasswordState } from "@/lib/password-reset-actions";

const initialFormState: ResetPasswordState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [formState, submitAction, isPending] = useActionState(resetPasswordAction, initialFormState);

  return (
    <form action={submitAction} noValidate className="flex flex-col gap-5">
      <AuthFormMessage message={formState.errorMessage} />
      <input type="hidden" name="token" value={token} />
      <PasswordField
        label="New password"
        name="newPassword"
        autoComplete="new-password"
        hint="At least 8 characters."
        required
        errorMessages={formState.fieldErrors?.newPassword}
      />
      <PasswordField
        label="New password again"
        name="confirmPassword"
        autoComplete="new-password"
        required
        errorMessages={formState.fieldErrors?.confirmPassword}
      />
      <Button type="submit" isLoading={isPending} className="mt-2 w-full">
        {isPending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}
