"use client";

import { useState, useTransition } from "react";
import type { ContentBlockKey, ContentBlockValue } from "@/lib/content/blocks";
import { saveContentBlockAction, type SaveContentBlockResult } from "@/lib/content-actions";

export type ContentBlockEditor<Value> = {
  value: Value;
  updateValue: (changes: Partial<Value>) => void;
  /** Validation messages for a dotted field path such as "items.2.title". */
  getErrors: (path: string) => string[] | undefined;
  save: () => void;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  saveResult: SaveContentBlockResult | null;
};

/** Holds one content block while the admin edits it, and saves it through the server action. */
export function useContentBlockEditor<Key extends ContentBlockKey>(
  blockKey: Key,
  initialValue: ContentBlockValue<Key>,
): ContentBlockEditor<ContentBlockValue<Key>> {
  const [value, setValue] = useState(initialValue);
  const [savedValue, setSavedValue] = useState(initialValue);
  const [saveResult, setSaveResult] = useState<SaveContentBlockResult | null>(null);
  const [isSaving, startSaving] = useTransition();

  function updateValue(changes: Partial<ContentBlockValue<Key>>) {
    setValue((currentValue) => ({ ...currentValue, ...changes }));
  }

  function save() {
    const valueBeingSaved = value;
    startSaving(async () => {
      const result = await saveContentBlockAction(blockKey, valueBeingSaved);
      setSaveResult(result);
      if (result.status === "saved") setSavedValue(valueBeingSaved);
    });
  }

  function getErrors(path: string) {
    return saveResult?.status === "invalid" ? saveResult.fieldErrors[path] : undefined;
  }

  return {
    value,
    updateValue,
    getErrors,
    save,
    isSaving,
    hasUnsavedChanges: JSON.stringify(value) !== JSON.stringify(savedValue),
    saveResult,
  };
}
