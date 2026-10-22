import Link from "next/link";
import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

export type ButtonVariant = "primary" | "secondary" | "outline" | "onCinema";

const baseClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3.5 font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:pointer-events-none disabled:opacity-50";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-saffron text-on-saffron",
  secondary: "bg-green text-on-green",
  outline: "border border-line text-ink",
  onCinema: "border border-cinema-line text-on-cinema",
};

/** Shared so anything that should look like a button can, without duplicating the classes. */
export function getButtonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
): string {
  return joinClassNames(baseClassName, variantClassNames[variant], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({
  variant,
  className,
  type = "button",
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClassName(variant, className)}
      {...buttonProps}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** A navigation link styled as a button. Use this, not <Button onClick={router.push}>. */
export function ButtonLink({ variant, className, ...linkProps }: ButtonLinkProps) {
  return <Link className={getButtonClassName(variant, className)} {...linkProps} />;
}
