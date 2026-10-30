import type { ReactNode } from "react";
import { joinClassNames } from "@/lib/class-names";

/** Classes shared by every input, textarea and select, so all fields look and focus alike. */
export function getFieldControlClassName(hasError: boolean): string {
  return joinClassNames(
    "w-full rounded-lg border bg-surface px-4 text-base text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:bg-sand disabled:text-muted",
    hasError ? "border-danger" : "border-line",
  );
}

/** The ids a control should list in aria-describedby, given what the shell renders. */
export function getFieldDescriptionIds(
  inputId: string,
  hasHint: boolean,
  hasError: boolean,
): string | undefined {
  const descriptionIds = [hasHint && `${inputId}-hint`, hasError && `${inputId}-error`].filter(
    Boolean,
  );
  return descriptionIds.length > 0 ? descriptionIds.join(" ") : undefined;
}

type FieldShellProps = {
  inputId: string;
  label: string;
  hint?: string;
  errorMessages?: string[];
  className?: string;
  children: ReactNode;
};

/** Label above, hint and errors below. The label is always visible — never a placeholder-only field. */
export function FieldShell({
  inputId,
  label,
  hint,
  errorMessages,
  className,
  children,
}: FieldShellProps) {
  return (
    <div className={joinClassNames("flex flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${inputId}-hint`} className="text-sm text-faint">
          {hint}
        </p>
      )}
      {Boolean(errorMessages?.length) && (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {errorMessages?.join(" ")}
        </p>
      )}
    </div>
  );
}
