"use client";

import { MailCheck } from "lucide-react";
import { useActionState } from "react";
import { AuthFormMessage } from "@/app/(marketing)/(auth)/_components/AuthFormMessage";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { requestPasswordResetAction, type ForgotPasswordState } from "@/lib/password-reset-actions";

const initialFormState: ForgotPasswordState = {};

export function ForgotPasswordForm() {
  const [formState, submitAction, isPending] = useActionState(requestPasswordResetAction, initialFormState);

  if (formState.isSent) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-green-soft text-green-ink">
          <MailCheck size={22} aria-hidden />
        </span>
        <p className="text-ink">
          If <strong className="break-all">{formState.submittedValues?.email}</strong> has an account, a reset link is
          on its way. It works for 30 minutes.
        </p>
        <p className="text-sm text-muted">Nothing after a few minutes? Check your spam folder.</p>
      </div>
    );
  }

  return (
    <form action={submitAction} noValidate className="flex flex-col gap-5">
      <AuthFormMessage message={formState.errorMessage} />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={formState.submittedValues?.email}
        errorMessages={formState.fieldErrors?.email}
      />
      <Button type="submit" isLoading={isPending} className="mt-2 w-full">
        {isPending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
