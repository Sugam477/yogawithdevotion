"use client";

import { Check, CircleAlert } from "lucide-react";
import { useEffect, type FormEvent, type ReactNode } from "react";
import type { ContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { Button } from "@/components/ui/Button";

type ContentEditorFormProps<Value> = {
  editor: ContentBlockEditor<Value>;
  children: ReactNode;
};

/** The frame of every content editor: the fields, then a save bar that stays in reach on long forms. */
export function ContentEditorForm<Value>({ editor, children }: ContentEditorFormProps<Value>) {
  const { hasUnsavedChanges, isSaving, saveResult, save } = editor;

  // Closing the tab with unsaved edits asks first, so an accidental swipe doesn't lose work.
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      {children}

      <div className="sticky bottom-0 -mx-5 flex flex-col gap-3 border-t border-line bg-bg/95 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between md:mx-0 md:rounded-xl md:border md:px-6">
        <div aria-live="polite" className="text-sm">
          <SaveStatus
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={isSaving}
            saveResult={saveResult}
          />
        </div>
        <Button type="submit" isLoading={isSaving} disabled={!hasUnsavedChanges}>
          {isSaving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

function SaveStatus({
  hasUnsavedChanges,
  isSaving,
  saveResult,
}: {
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  saveResult: ContentBlockEditor<unknown>["saveResult"];
}) {
  if (isSaving) return <p className="text-muted">Saving…</p>;

  if (saveResult?.status === "invalid") {
    return (
      <p className="flex items-center gap-2 text-danger">
        <CircleAlert size={16} aria-hidden /> {saveResult.message}
      </p>
    );
  }
  if (hasUnsavedChanges) return <p className="text-muted">You have unsaved changes.</p>;
  if (saveResult?.status === "saved") {
    return (
      <p className="flex items-center gap-2 text-green-ink">
        <Check size={16} aria-hidden /> Saved — the website is updated.
      </p>
    );
  }
  return <p className="text-faint">No changes yet.</p>;
}
