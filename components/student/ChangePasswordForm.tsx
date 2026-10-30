"use client";

import { useActionState } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { changePasswordAction, type AccountFormState } from "@/lib/account-actions";

const initialFormState: AccountFormState = {};

/** The fields clear after every submit (React resets the form), so no password lingers on screen. */
export function ChangePasswordForm() {
  const [formState, submitAction, isPending] = useActionState(changePasswordAction, initialFormState);

  return (
    <form action={submitAction} noValidate className="flex flex-col gap-6">
      <PasswordField
        label="Current password"
        name="currentPassword"
        autoComplete="current-password"
        errorMessages={formState.fieldErrors?.currentPassword}
      />
      <PasswordField
        label="New password"
        name="newPassword"
        autoComplete="new-password"
        hint="At least 8 characters."
        errorMessages={formState.fieldErrors?.newPassword}
      />
      <PasswordField
        label="New password again"
        name="confirmPassword"
        autoComplete="new-password"
        errorMessages={formState.fieldErrors?.confirmPassword}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved"}
          errorMessage={formState.errorMessage}
          savedMessage="Password changed."
        />
        <Button type="submit" isLoading={isPending}>
          {isPending ? "Changing…" : "Change password"}
        </Button>
      </div>
    </form>
  );
}
