import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

export type ButtonVariant = "primary" | "secondary" | "outline" | "onCinema";

// Disabled looks unavailable everywhere: faded, greyed, no hover, a "not allowed" cursor.
// A loading button is disabled too, but only lightly dimmed with a "wait" cursor: it's busy, not unavailable.
const baseClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3.5 font-bold transition duration-200 ease-out not-disabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-45 disabled:saturate-50 aria-busy:disabled:cursor-wait aria-busy:disabled:opacity-80 aria-busy:disabled:saturate-100";

const variantClassNames: Record<ButtonVariant, string> = {
  // Filled buttons rise with a soft glow in their own colour; outlined ones warm up.
  primary: "bg-saffron text-on-saffron not-disabled:hover:-translate-y-0.5 not-disabled:hover:shadow-lg not-disabled:hover:shadow-saffron/30",
  secondary: "bg-green text-on-green not-disabled:hover:-translate-y-0.5 not-disabled:hover:shadow-lg not-disabled:hover:shadow-green/30",
  outline:
    "border border-line text-ink not-disabled:hover:border-saffron-line not-disabled:hover:bg-saffron-soft not-disabled:hover:text-saffron-ink",
  onCinema: "border border-cinema-line text-on-cinema not-disabled:hover:border-on-cinema-2 not-disabled:hover:bg-cinema-2",
};

/** Shared so anything that should look like a button can, without duplicating the classes. */
export function getButtonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
): string {
  return joinClassNames(baseClassName, variantClassNames[variant], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  /** While true: a spinner, disabled, and announced as busy — every button that waits looks the same. */
  isLoading?: boolean;
};

export function Button({
  variant,
  className,
  type = "button",
  isLoading = false,
  disabled,
  children,
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClassName(variant, className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...buttonProps}
    >
      {isLoading && <LoaderCircle size={18} className="shrink-0 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** A navigation link styled as a button. Use this, not <Button onClick={router.push}>. */
export function ButtonLink({ variant, className, ...linkProps }: ButtonLinkProps) {
  return <Link className={getButtonClassName(variant, className)} {...linkProps} />;
}
