"use client";

import { useActionState, type FormEvent, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import type { ActionResult } from "@/lib/admin-forms";

type ActionButtonProps = {
  /** A Server Action with its ids already bound. */
  action: (previousState: ActionResult) => Promise<ActionResult>;
  children: ReactNode;
  variant?: ButtonVariant;
  /** Asked before running — for anything destructive. */
  confirmMessage?: string;
  ariaLabel?: string;
  className?: string;
};

/** One button that runs one Server Action, and shows its error next to it if it fails. */
export function ActionButton({
  action,
  children,
  variant = "outline",
  confirmMessage,
  ariaLabel,
  className,
}: ActionButtonProps) {
  const [result, runAction, isPending] = useActionState(action, {});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
  }

  return (
    <form action={runAction} onSubmit={handleSubmit} className={className}>
      <Button
        type="submit"
        variant={variant}
        isLoading={isPending}
        aria-label={ariaLabel}
        className="px-4 py-2.5 text-sm"
      >
        {isPending && ariaLabel ? null : children}
      </Button>
      {result.errorMessage && (
        <p role="alert" className="mt-2 max-w-xs text-sm text-danger">
          {result.errorMessage}
        </p>
      )}
    </form>
  );
}
