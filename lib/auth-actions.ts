"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/lib/auth";
import { getHomePathFor, STUDENT_HOME_PATH } from "@/lib/entitlements";
import { hashPassword } from "@/lib/password";
import {
  createUserWithPassword,
  getUserByEmail,
  hasUserWithEmail,
} from "@/lib/queries/users";
import {
  createAccountSchema,
  redirectPathSchema,
  signInSchema,
} from "@/lib/validations/auth";

// TODO(phase 6): rate-limit sign-in and create-account before launch
// (CONVENTIONS.md §13). It needs shared storage, not in-memory counters.

export type AuthFormState = {
  errorMessage?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password", string[]>>;
  // Echoed back so a failed submit does not clear what the visitor typed.
  submittedValues?: { name?: string; email?: string };
};

function getOptionalRedirectPath(formData: FormData): string | null {
  const requestedPath = formData.get("callbackUrl");
  if (typeof requestedPath !== "string" || requestedPath === "") return null;
  return redirectPathSchema.parse(requestedPath);
}

export async function signInWithPassword(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const submittedEmail = String(formData.get("email") ?? "");
  const parsedInput = signInSchema.safeParse({
    email: submittedEmail,
    password: formData.get("password"),
  });
  if (!parsedInput.success) {
    return {
      fieldErrors: z.flattenError(parsedInput.error).fieldErrors,
      submittedValues: { email: submittedEmail },
    };
  }

  try {
    await signIn("credentials", { ...parsedInput.data, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        errorMessage: "That email and password don't match. Check them and try again.",
        submittedValues: { email: submittedEmail },
      };
    }
    throw error;
  }

  // The new session cookie is not readable until the next request, so look
  // the user up by email to choose where they land.
  const user = await getUserByEmail(parsedInput.data.email);
  if (!user) throw new Error("Signed-in user not found");
  redirect(getOptionalRedirectPath(formData) ?? getHomePathFor(user));
}

export async function createAccountWithPassword(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const submittedValues = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsedInput = createAccountSchema.safeParse({
    ...submittedValues,
    password: formData.get("password"),
  });
  if (!parsedInput.success) {
    return {
      fieldErrors: z.flattenError(parsedInput.error).fieldErrors,
      submittedValues,
    };
  }

  const { name, email, password } = parsedInput.data;
  if (await hasUserWithEmail(email)) {
    return {
      fieldErrors: { email: ["That email already has an account. Sign in instead."] },
      submittedValues,
    };
  }

  await createUserWithPassword({
    name,
    email,
    passwordHash: await hashPassword(password),
  });
  await signIn("credentials", { email, password, redirect: false });
  redirect(getOptionalRedirectPath(formData) ?? STUDENT_HOME_PATH);
}

export async function signInWithGoogle(formData: FormData) {
  await signIn("google", {
    redirectTo: getOptionalRedirectPath(formData) ?? STUDENT_HOME_PATH,
  });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/" });
}
