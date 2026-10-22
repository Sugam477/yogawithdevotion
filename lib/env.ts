import { z } from "zod";

/**
 * Every server-side environment variable, validated once at startup.
 * Imported by next.config.ts, so a missing or malformed value fails
 * `next dev` and `next build` instead of a customer's checkout.
 *
 * Variables for later phases are optional until that phase lands; make each
 * one required in the same commit that starts using it.
 */
const environmentSchema = z
  .object({
    // Phase 1
    DATABASE_URL: z.url(),
    AUTH_SECRET: z.string().min(32, "Generate one with: openssl rand -base64 32"),
    AUTH_GOOGLE_ID: z.string().min(1).optional(),
    AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
    NEXT_PUBLIC_SITE_URL: z.url(),

    // Phase 3
    BUNNY_LIBRARY_ID: z.string().min(1).optional(),
    BUNNY_API_KEY: z.string().min(1).optional(),
    BUNNY_TOKEN_KEY: z.string().min(1).optional(),
    R2_ACCOUNT_ID: z.string().min(1).optional(),
    R2_ACCESS_KEY_ID: z.string().min(1).optional(),
    R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),

    // Phase 4
    RAZORPAY_KEY_ID: z.string().min(1).optional(),
    RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().min(1).optional(),
    STRIPE_SECRET_KEY: z.string().min(1).optional(),
    STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),

    // Phase 2 — optional: without it, "Book a session" falls back to the contact section
    NEXT_PUBLIC_CAL_USERNAME: z.string().min(1).optional(),
  })
  .refine(
    (environment) =>
      Boolean(environment.AUTH_GOOGLE_ID) === Boolean(environment.AUTH_GOOGLE_SECRET),
    { message: "Set both AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET, or neither." },
  );

// An empty line in .env.local (`STRIPE_SECRET_KEY=`) means "not set", not "".
function withEmptyValuesRemoved(rawEnvironment: NodeJS.ProcessEnv) {
  return Object.fromEntries(
    Object.entries(rawEnvironment).filter(([, value]) => value !== ""),
  );
}

const parsedEnvironment = environmentSchema.safeParse(
  withEmptyValuesRemoved(process.env),
);

if (!parsedEnvironment.success) {
  throw new Error(
    `Invalid environment variables — compare .env.local with .env.example:\n${z.prettifyError(parsedEnvironment.error)}`,
  );
}

export const env = parsedEnvironment.data;

export const isGoogleSignInEnabled = Boolean(
  env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET,
);
