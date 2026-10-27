"use server";

import { z } from "zod";
import { signIn } from "@/lib/auth";
import { INVALID_FORM_MESSAGE, readTextFields, type AdminFormState } from "@/lib/admin-forms";
import { requireSignedInUser } from "@/lib/entitlements";
import { hashPassword, isPasswordCorrect } from "@/lib/password";
import { getUserPasswordHash, updateUserPasswordHash, updateUserProfile } from "@/lib/queries/users";
import { consumeRateLimit, formatRetryAfter, rateLimitRules } from "@/lib/rate-limit";
import { changePasswordSchema, profileSchema } from "@/lib/validations/auth";

/*
 * The signed-in person's own account. Each action reads who is asking from the
 * session, never from the form, so nobody can edit someone else's account.
 */

export type AccountFormState = AdminFormState;

export async function saveProfileAction(
  _previousState: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireSignedInUser();
  const submittedValues = readTextFields(formData, ["name", "whatsapp"]);
  const parsedProfile = profileSchema.safeParse(submittedValues);
  if (!parsedProfile.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedProfile.error).fieldErrors,
      submittedValues,
    };
  }

  await updateUserProfile(user.id, {
    name: parsedProfile.data.name,
    whatsapp: parsedProfile.data.whatsapp || null,
  });
  return { status: "saved", submittedValues };
}

export async function changePasswordAction(
  _previousState: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireSignedInUser();
  // Passwords are never echoed back into the form.
  const parsedPasswords = changePasswordSchema.safeParse(
    readTextFields(formData, ["currentPassword", "newPassword", "confirmPassword"]),
  );
  if (!parsedPasswords.success) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: z.flattenError(parsedPasswords.error).fieldErrors,
    };
  }

  const rateLimit = await consumeRateLimit(rateLimitRules.changePasswordPerUser, user.id);
  if (!rateLimit.isAllowed) {
    return { errorMessage: `Too many attempts. ${formatRetryAfter(rateLimit.retryAfterSeconds)}` };
  }

  const currentPasswordHash = await getUserPasswordHash(user.id);
  if (!currentPasswordHash) {
    return { errorMessage: "This account signs in with Google, so it has no password to change." };
  }
  if (!(await isPasswordCorrect(parsedPasswords.data.currentPassword, currentPasswordHash))) {
    return {
      errorMessage: INVALID_FORM_MESSAGE,
      fieldErrors: { currentPassword: ["That isn't your current password."] },
    };
  }

  await updateUserPasswordHash(user.id, await hashPassword(parsedPasswords.data.newPassword));
  // The change signs out every session, this one included; sign this device
  // back in with the new password so only the other devices are logged out.
  await signIn("credentials", {
    email: user.email,
    password: parsedPasswords.data.newPassword,
    redirect: false,
  });
  return { status: "saved" };
}
