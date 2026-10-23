import type { ComponentProps } from "react";
import {
  FieldShell,
  getFieldControlClassName,
  getFieldDescriptionIds,
} from "@/components/ui/FieldShell";
import { joinClassNames } from "@/lib/class-names";

export type SelectOption = { value: string; label: string };

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  name: string;
  options: SelectOption[];
  hint?: string;
  errorMessages?: string[];
};

export function SelectField({
  label,
  name,
  options,
  hint,
  errorMessages,
  className,
  ...selectProps
}: SelectFieldProps) {
  const inputId = selectProps.id ?? name;
  const hasError = Boolean(errorMessages?.length);

  return (
    <FieldShell
      inputId={inputId}
      label={label}
      hint={hint}
      errorMessages={errorMessages}
      className={className}
    >
      <select
        id={inputId}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={getFieldDescriptionIds(inputId, Boolean(hint), hasError)}
        className={joinClassNames("min-h-12", getFieldControlClassName(hasError))}
        {...selectProps}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
