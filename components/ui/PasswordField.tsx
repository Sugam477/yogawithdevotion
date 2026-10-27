"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import {
  FieldShell,
  getFieldControlClassName,
  getFieldDescriptionIds,
} from "@/components/ui/FieldShell";
import { joinClassNames } from "@/lib/class-names";

type PasswordFieldProps = Omit<ComponentProps<"input">, "type"> & {
  label: string;
  name: string;
  hint?: string;
  errorMessages?: string[];
};

/** A password input with a show/hide button, so people on phones can check what they typed. */
export function PasswordField({
  label,
  name,
  hint,
  errorMessages,
  className,
  ...inputProps
}: PasswordFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const inputId = inputProps.id ?? name;
  const hasError = Boolean(errorMessages?.length);
  const VisibilityIcon = isPasswordVisible ? EyeOff : Eye;

  return (
    <FieldShell
      inputId={inputId}
      label={label}
      hint={hint}
      errorMessages={errorMessages}
      className={className}
    >
      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={isPasswordVisible ? "text" : "password"}
          aria-invalid={hasError || undefined}
          aria-describedby={getFieldDescriptionIds(inputId, Boolean(hint), hasError)}
          // Stops phones from "correcting" a visible password.
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={joinClassNames("min-h-12 pr-12", getFieldControlClassName(hasError))}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
          aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          aria-pressed={isPasswordVisible}
          aria-controls={inputId}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-saffron"
        >
          <VisibilityIcon size={20} aria-hidden />
        </button>
      </div>
    </FieldShell>
  );
}
