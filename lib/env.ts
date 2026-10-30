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
    // QA only (scripts/qa): sends "Continue with Google" to a stand-in Google on
    // this machine. Never set it anywhere else; only localhost addresses are accepted.
    AUTH_GOOGLE_ISSUER: z
      .url()
      .refine((url) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname), "Only a localhost stand-in is allowed.")
      .optional(),
    NEXT_PUBLIC_SITE_URL: z.url(),

    // Phase 3
    BUNNY_LIBRARY_ID: z.string().min(1).optional(),
    BUNNY_API_KEY: z.string().min(1).optional(),
    BUNNY_TOKEN_KEY: z.string().min(1).optional(),
    // Media uploads (photos, the hero video). Optional: without them the admin
    // hides the upload button and fields accept a path or link instead.
    R2_ACCOUNT_ID: z.string().min(1).optional(),
    R2_ACCESS_KEY_ID: z.string().min(1).optional(),
    R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    R2_BUCKET_NAME: z.string().min(1).optional(),
    // A second bucket with public access OFF, for paid PDFs. Optional like the rest.
    R2_PRIVATE_BUCKET_NAME: z.string().min(1).optional(),
    // Where uploaded files are publicly served: the bucket's r2.dev URL or custom domain.
    R2_PUBLIC_URL: z.url().optional(),
    // Local development only: the S3-compatible server from compose.yaml.
    R2_ENDPOINT: z.url().optional(),

    // Phase 4
    // The key id is public by design (Razorpay Checkout needs it); the secret never leaves the server.
    RAZORPAY_KEY_ID: z.string().min(1).optional(),
    RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
    // Chosen by us and typed into the Razorpay dashboard's webhook settings.
    RAZORPAY_WEBHOOK_SECRET: z.string().min(16).optional(),
    STRIPE_SECRET_KEY: z.string().min(1).optional(),
    STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    // The sender, on a domain verified in Resend: "YogaWithDevotion <hello@example.com>".
    EMAIL_FROM: z.string().min(3).optional(),

    // Phase 2 — optional: without it, "Book a session" falls back to the contact section
    NEXT_PUBLIC_CAL_USERNAME: z.string().min(1).optional(),
    // Paid sessions. Chosen by us and typed into Cal.com → Settings → Developer → Webhooks.
    CAL_WEBHOOK_SECRET: z.string().min(16).optional(),
    // Cal.com → Settings → Developer → API keys. Lets the webhook cancel bookings nobody paid for.
    CAL_API_KEY: z.string().min(1).optional(),
  })
  .refine(
    (environment) =>
      Boolean(environment.AUTH_GOOGLE_ID) === Boolean(environment.AUTH_GOOGLE_SECRET),
    { message: "Set both AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET, or neither." },
  )
  .refine(
    (environment) => Boolean(environment.RAZORPAY_KEY_ID) === Boolean(environment.RAZORPAY_KEY_SECRET),
    { message: "Set both RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, or neither." },
  )
  .refine((environment) => Boolean(environment.RESEND_API_KEY) === Boolean(environment.EMAIL_FROM), {
    message: "Set both RESEND_API_KEY and EMAIL_FROM, or neither.",
  })
  .refine(
    (environment) => {
      const storageValues = [
        environment.R2_ACCESS_KEY_ID,
        environment.R2_SECRET_ACCESS_KEY,
        environment.R2_BUCKET_NAME,
        environment.R2_PUBLIC_URL,
        environment.R2_ACCOUNT_ID ?? environment.R2_ENDPOINT,
      ];
      return storageValues.every(Boolean) || !storageValues.some(Boolean);
    },
    {
      message:
        "Set all of R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL and R2_ACCOUNT_ID (or R2_ENDPOINT locally), or none.",
    },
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

export const isMediaUploadEnabled = Boolean(
  env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME && env.R2_PUBLIC_URL,
);

/** Paid PDFs need the storage credentials and a bucket that is never public. */
export const isPrivateFileStorageEnabled = Boolean(
  env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_PRIVATE_BUCKET_NAME,
);

/** Without Resend, emails are printed to the server log instead — fine locally, never in production. */
export const isEmailSendingEnabled = Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);

/** Checkout needs the API keys; fulfilment needs the webhook secret too. */
export const isRazorpayCheckoutEnabled = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

/**
 * Paid sessions need Razorpay to take the money, a Cal.com username to book
 * on, and the Cal.com webhook secret so a booking can claim what was paid for.
 */
export const isPaidSessionBookingEnabled = Boolean(
  isRazorpayCheckoutEnabled && env.NEXT_PUBLIC_CAL_USERNAME && env.CAL_WEBHOOK_SECRET,
);
