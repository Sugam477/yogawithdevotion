/*
 * Shared by the admin's Server Actions and the forms that call them. Kept out
 * of the "use server" files, which may only export async functions.
 */

export type AdminFormState = {
  status?: "saved";
  errorMessage?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  // Echoed back so a failed submit does not clear what the admin typed.
  submittedValues?: Record<string, string>;
};

export type ActionResult = { errorMessage?: string };

export const INVALID_FORM_MESSAGE = "Some fields need attention before this can be saved.";

export function readTextFields(formData: FormData, fieldNames: readonly string[]) {
  return Object.fromEntries(
    fieldNames.map((fieldName) => [fieldName, String(formData.get(fieldName) ?? "")]),
  );
}
