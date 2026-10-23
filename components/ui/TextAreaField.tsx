import type { ComponentProps } from "react";
import {
  FieldShell,
  getFieldControlClassName,
  getFieldDescriptionIds,
} from "@/components/ui/FieldShell";
import { joinClassNames } from "@/lib/class-names";

type TextAreaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  name: string;
  hint?: string;
  errorMessages?: string[];
};

/** A labelled multi-line field. Grows with its content where the browser supports it. */
export function TextAreaField({
  label,
  name,
  hint,
  errorMessages,
  className,
  rows = 4,
  ...textAreaProps
}: TextAreaFieldProps) {
  const inputId = textAreaProps.id ?? name;
  const hasError = Boolean(errorMessages?.length);

  return (
    <FieldShell
      inputId={inputId}
      label={label}
      hint={hint}
      errorMessages={errorMessages}
      className={className}
    >
      <textarea
        id={inputId}
        name={name}
        rows={rows}
        aria-invalid={hasError || undefined}
        aria-describedby={getFieldDescriptionIds(inputId, Boolean(hint), hasError)}
        className={joinClassNames(
          "field-sizing-content min-h-24 py-3 leading-relaxed",
          getFieldControlClassName(hasError),
        )}
        {...textAreaProps}
      />
    </FieldShell>
  );
}
