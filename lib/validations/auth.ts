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

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: emailSchema,
  password: z
    .string()
    .min(MINIMUM_PASSWORD_LENGTH, `Use at least ${MINIMUM_PASSWORD_LENGTH} characters.`)
    .max(MAXIMUM_PASSWORD_LENGTH, `Use at most ${MAXIMUM_PASSWORD_LENGTH} characters.`),
});

/**
 * Only same-site paths are allowed after sign-in. "//evil.com" is a
 * protocol-relative URL to another site, so it is rejected too.
 */
export const redirectPathSchema = z
  .string()
  .refine((path) => path.startsWith("/") && !path.startsWith("//"))
  .catch("/my-practice");
