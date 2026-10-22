type AuthFormMessageProps = {
  message?: string;
};

/** The form-level error, announced to screen readers as soon as it appears. */
export function AuthFormMessage({ message }: AuthFormMessageProps) {
  return (
    <div aria-live="polite">
      {message && (
        <p className="rounded-lg border border-danger/40 bg-surface px-4 py-3 text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
