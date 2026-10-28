"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import type { AuthFormState } from "@/lib/auth-actions";
import { sendEmail } from "@/lib/email";
import { renderBrandedEmail } from "@/lib/email-template";
import { env } from "@/lib/env";
import { hashPassword } from "@/lib/password";
import { hashPasswordResetToken } from "@/lib/password-reset-tokens";
import {
  createPasswordResetToken,
  deleteExpiredPasswordResetTokens,
  redeemPasswordResetToken,
} from "@/lib/queries/password-resets";
import { getUserByEmail } from "@/lib/queries/users";
import { consumeRateLimit, formatRetryAfter, getClientIpAddress, rateLimitRules } from "@/lib/rate-limit";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations/auth";

/*
 * "Forgot password": a one-time link, valid for 30 minutes, emailed to the
 * account's address. Only the link's hash is stored.
 */

const RESET_LINK_LIFETIME_MINUTES = 30;
const TOKEN_LENGTH_IN_BYTES = 32;

export type ForgotPasswordState = AuthFormState & { isSent?: boolean };

export type ResetPasswordState = {
  errorMessage?: string;
  fieldErrors?: Partial<Record<"newPassword" | "confirmPassword", string[]>>;
};

function buildResetEmail(resetUrl: string, name: string | null) {
  return {
    subject: "Reset your YogaWithDevotion password",
    ...renderBrandedEmail({
      previewText: `Your link to set a new password works for ${RESET_LINK_LIFETIME_MINUTES} minutes.`,
      heading: "Set a new password",
      paragraphs: [
        name ? `Hello ${name},` : "Hello,",
        `Someone asked to reset the password for your YogaWithDevotion account. The link works once, for ${RESET_LINK_LIFETIME_MINUTES} minutes.`,
      ],
      action: { label: "Set a new password", url: resetUrl },
      closingNote: "If it wasn't you, ignore this email — your password stays the same.",
    }),
  };
}

export async function requestPasswordResetAction(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const submittedEmail = String(formData.get("email") ?? "");
  const parsedInput = forgotPasswordSchema.safeParse({ email: submittedEmail });
  if (!parsedInput.success) {
    return {
      fieldErrors: z.flattenError(parsedInput.error).fieldErrors,
      submittedValues: { email: submittedEmail },
    };
  }
  const { email } = parsedInput.data;

  const [emailLimit, ipAddressLimit] = await Promise.all([
    consumeRateLimit(rateLimitRules.forgotPasswordPerEmail, email),
    consumeRateLimit(rateLimitRules.forgotPasswordPerIpAddress, getClientIpAddress(await headers())),
  ]);
  const blockedLimit = [emailLimit, ipAddressLimit].find((limit) => !limit.isAllowed);
  if (blockedLimit && !blockedLimit.isAllowed) {
    return {
      errorMessage: `Too many reset requests. ${formatRetryAfter(blockedLimit.retryAfterSeconds)}`,
      submittedValues: { email: submittedEmail },
    };
  }

  // The answer is the same whether or not the account exists, so this form
  // can't be used to find out who has an account.
  const user = await getUserByEmail(email);
  if (user) {
    const token = randomBytes(TOKEN_LENGTH_IN_BYTES).toString("base64url");
    await createPasswordResetToken({
      userId: user.id,
      tokenHash: hashPasswordResetToken(token),
      expiresAt: new Date(Date.now() + RESET_LINK_LIFETIME_MINUTES * 60 * 1000),
    });
    const resetUrl = new URL(`/reset-password?token=${token}`, env.NEXT_PUBLIC_SITE_URL).toString();

    // Sent after the response, so a slow email service never delays the page.
    after(async () => {
      try {
        await sendEmail({ to: user.email, ...buildResetEmail(resetUrl, user.name) });
        await deleteExpiredPasswordResetTokens();
      } catch (error) {
        console.error("Password reset email failed", error);
      }
    });
  }

  return { isSent: true, submittedValues: { email } };
}

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsedInput = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsedInput.success) {
    const { token: tokenErrors, ...fieldErrors } = z.flattenError(parsedInput.error).fieldErrors;
    if (tokenErrors) return { errorMessage: "This reset link isn't valid. Ask for a new one." };
    return { fieldErrors };
  }

  const rateLimit = await consumeRateLimit(
    rateLimitRules.resetPasswordPerIpAddress,
    getClientIpAddress(await headers()),
  );
  if (!rateLimit.isAllowed) {
    return { errorMessage: `Too many attempts. ${formatRetryAfter(rateLimit.retryAfterSeconds)}` };
  }

  const isReset = await redeemPasswordResetToken(
    hashPasswordResetToken(parsedInput.data.token),
    await hashPassword(parsedInput.data.newPassword),
  );
  if (!isReset) {
    return { errorMessage: "This reset link has expired or was already used. Ask for a new one." };
  }
  redirect("/sign-in?passwordReset=done");
}
