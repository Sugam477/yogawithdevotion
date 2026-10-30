import { useEffect, useRef, useState, type RefObject } from "react";

/** The form's current values, as one comparable string. Chosen files are left out. */
function readFormValues(form: HTMLFormElement): string {
  const values = [...new FormData(form).entries()].filter(([, value]) => typeof value === "string");
  return JSON.stringify(values);
}

/**
 * Whether the form differs from what was last saved, so its Save button can
 * be disabled until there is something to save. `savedVersion` is a new value
 * each time a save succeeds (the action's returned state) and null otherwise;
 * the form's values at a successful save become the new baseline. A failed
 * save leaves the changes counted as unsaved.
 */
export function useUnsavedChanges(formRef: RefObject<HTMLFormElement | null>, savedVersion: unknown): boolean {
  const savedValuesRef = useRef<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedVersion, setLastSavedVersion] = useState(savedVersion);

  // A new successful save: clean again (adjusting state during render, not in an effect).
  if (savedVersion !== lastSavedVersion) {
    setLastSavedVersion(savedVersion);
    if (savedVersion !== null) setHasUnsavedChanges(false);
  }

  // The values on screen once that save has rendered are the saved ones.
  useEffect(() => {
    const isFirstRender = savedValuesRef.current === null;
    if (formRef.current && (isFirstRender || savedVersion !== null)) {
      savedValuesRef.current = readFormValues(formRef.current);
    }
  }, [formRef, savedVersion]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    function compareWithSaved() {
      if (form && savedValuesRef.current !== null) {
        setHasUnsavedChanges(readFormValues(form) !== savedValuesRef.current);
      }
    }
    // Typing fires input/change. Values set by code — an uploaded image's hidden
    // field — fire neither, but do change the hidden input's value attribute.
    const valueObserver = new MutationObserver(compareWithSaved);
    valueObserver.observe(form, { subtree: true, attributes: true, attributeFilter: ["value"] });
    form.addEventListener("input", compareWithSaved);
    form.addEventListener("change", compareWithSaved);
    return () => {
      valueObserver.disconnect();
      form.removeEventListener("input", compareWithSaved);
      form.removeEventListener("change", compareWithSaved);
    };
  }, [formRef]);

  return hasUnsavedChanges;
}
