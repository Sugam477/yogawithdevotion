import { useEffect, useRef, useState, type RefObject } from "react";

/** The form's current values, as one comparable string. Chosen files are left out. */
function readFormValues(form: HTMLFormElement): string {
  const values = [...new FormData(form).entries()].filter(([, value]) => typeof value === "string");
  return JSON.stringify(values);
}

const LEAVE_WARNING = "You have unsaved changes. Leave this page without saving them?";

/**
 * Asks before unsaved edits are lost. Closing or reloading the tab gets the
 * browser's own prompt; clicking a link inside the site never fires that
 * (Next.js navigates without unloading), so those clicks are caught first.
 */
export function useLeaveWarning(hasUnsavedChanges: boolean): void {
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    function handleLinkClick(event: MouseEvent) {
      // A modified click opens a new tab, which leaves this page as it is.
      const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (event.defaultPrevented || event.button !== 0 || isModifiedClick) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const destination = new URL(link.href);
      // Another site unloads this one, so the beforeunload prompt covers it.
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
      if (!window.confirm(LEAVE_WARNING)) {
        event.preventDefault();
        // Captured on the document, so Next.js's own link handler never runs.
        event.stopPropagation();
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleLinkClick, { capture: true });
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleLinkClick, { capture: true });
    };
  }, [hasUnsavedChanges]);
}

/**
 * Whether the form differs from what was last saved, so its Save button can
 * be disabled until there is something to save. Leaving the page with unsaved
 * changes asks first (useLeaveWarning). `savedVersion` is a new value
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
      // Re-rendering after the save changes input attributes, which can run the
      // comparison below before this new baseline exists and mark the form dirty
      // again. Clean is the truth once the baseline is the values on screen.
      if (!isFirstRender) setHasUnsavedChanges(false);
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

  useLeaveWarning(hasUnsavedChanges);
  return hasUnsavedChanges;
}
