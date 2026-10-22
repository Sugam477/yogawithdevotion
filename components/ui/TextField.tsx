import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  errorMessages?: string[];
};

/** A labelled input with its validation messages. The label is always visible — never a placeholder-only field. */
export function TextField({
  label,
  name,
  errorMessages,
  className,
  ...inputProps
}: TextFieldProps) {
  const inputId = inputProps.id ?? name;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(errorMessages?.length);

  return (
    <div className={joinClassNames("flex flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={joinClassNames(
          "min-h-12 rounded-lg border bg-surface px-4 text-base text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron",
          hasError ? "border-danger" : "border-line",
        )}
        {...inputProps}
      />
      {hasError && (
        <p id={errorId} className="text-sm text-danger">
          {errorMessages?.join(" ")}
        </p>
      )}
    </div>
  );
}
