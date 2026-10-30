"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

/**
 * A submit button that shows the loading spinner while its form is being
 * sent — for forms without their own pending state (sign out, Google, search).
 */
export function SubmitButton(buttonProps: Omit<ComponentProps<typeof Button>, "type" | "isLoading">) {
  const { pending } = useFormStatus();
  return <Button type="submit" isLoading={pending} {...buttonProps} />;
}
