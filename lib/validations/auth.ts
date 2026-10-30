import { z } from "zod";

const MINIMUM_PASSWORD_LENGTH = 8;
// scrypt hashes whatever it is given; a cap stops a megabyte "password" from
// tying up the server.
const MAXIMUM_PASSWORD_LENGTH = 128;

const emailSchema = z
  .email("Enter a valid email address.")
  .trim()
  .toLowerCase();

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(MAXIMUM_PASSWORD_LENGTH),
});

/** The rules for any password a person chooses: at sign-up and when changing it. */
export const newPasswordSchema = z
  .string()
  .min(MINIMUM_PASSWORD_LENGTH, `Use at least ${MINIMUM_PASSWORD_LENGTH} characters.`)
  .max(MAXIMUM_PASSWORD_LENGTH, `Use at most ${MAXIMUM_PASSWORD_LENGTH} characters.`);

export const personNameSchema = z.string().trim().min(1, "Enter your name.").max(100);

// Digits only, with country code, so the teacher can message from WhatsApp directly. Optional.
export const whatsappNumberSchema = z
  .string()
  .trim()
  .transform((number) => number.replace(/[\s()+-]/g, ""))
  .refine((number) => /^(\d{8,15})?$/.test(number), "Digits only, with the country code, e.g. 919812345678.");

export const createAccountSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  whatsapp: whatsappNumberSchema,
  password: newPasswordSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password.").max(MAXIMUM_PASSWORD_LENGTH),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().max(MAXIMUM_PASSWORD_LENGTH),
  })
  .refine((passwords) => passwords.confirmPassword === passwords.newPassword, {
    path: ["confirmPassword"],
    message: "This doesn't match the new password.",
  })
  .refine((passwords) => passwords.newPassword !== passwords.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from your current one.",
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

/** base64url of 32 random bytes: 43 characters. Anything else is not one of ours. */
export const passwordResetTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export const resetPasswordSchema = z
  .object({
    token: passwordResetTokenSchema,
    newPassword: newPasswordSchema,
    confirmPassword: z.string().max(MAXIMUM_PASSWORD_LENGTH),
  })
  .refine((passwords) => passwords.confirmPassword === passwords.newPassword, {
    path: ["confirmPassword"],
    message: "This doesn't match the new password.",
  });

export const profileSchema = z.object({
  name: personNameSchema,
  whatsapp: whatsappNumberSchema,
});

// Any origin will do: only whether the path stays on it matters.
const PLACEHOLDER_ORIGIN = "http://same-site.invalid";

/**
 * Only same-site paths are allowed after sign-in. "//evil.com" is a
 * protocol-relative URL to another site, and browsers read "/\evil.com" (or
 * one with a tab in it) the same way, so the path is parsed as a browser would
 * and must still be on our origin.
 */
export const redirectPathSchema = z
  .string()
  .refine((path) => {
    if (!path.startsWith("/")) return false;
    try {
      return new URL(path, PLACEHOLDER_ORIGIN).origin === PLACEHOLDER_ORIGIN;
    } catch {
      return false;
    }
  })
  .catch("/my-practice");
