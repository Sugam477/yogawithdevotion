import type { ComponentProps } from "react";
import {
  FieldShell,
  getFieldControlClassName,
  getFieldDescriptionIds,
} from "@/components/ui/FieldShell";
import { joinClassNames } from "@/lib/class-names";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  hint?: string;
  errorMessages?: string[];
};

/** A labelled input with its hint and validation messages. */
export function TextField({
  label,
  name,
  hint,
  errorMessages,
  className,
  ...inputProps
}: TextFieldProps) {
  const inputId = inputProps.id ?? name;
  const hasError = Boolean(errorMessages?.length);

  return (
    <FieldShell
      inputId={inputId}
      label={label}
      hint={hint}
      errorMessages={errorMessages}
      className={className}
    >
      <input
        id={inputId}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={getFieldDescriptionIds(inputId, Boolean(hint), hasError)}
        className={joinClassNames("min-h-12", getFieldControlClassName(hasError))}
        {...inputProps}
      />
    </FieldShell>
  );
}
