import { Check, CircleAlert } from "lucide-react";

type FormStatusMessageProps = {
  isSaved?: boolean;
  errorMessage?: string;
  savedMessage?: string;
};

/** The form-level result, announced to screen readers as soon as it changes. */
export function FormStatusMessage({
  isSaved,
  errorMessage,
  savedMessage = "Saved.",
}: FormStatusMessageProps) {
  return (
    <div aria-live="polite" className="text-sm">
      {errorMessage && (
        <p className="flex items-center gap-2 text-danger">
          <CircleAlert size={16} aria-hidden /> {errorMessage}
        </p>
      )}
      {isSaved && !errorMessage && (
        <p className="flex items-center gap-2 text-green-ink">
          <Check size={16} aria-hidden /> {savedMessage}
        </p>
      )}
    </div>
  );
}
