import { createHash } from "node:crypto";
import { deleteRateLimitBucketsOlderThan, recordRateLimitHit } from "@/lib/queries/rate-limits";

/*
 * Limits how often one visitor can try something expensive or guessable
 * (CLAUDE.md §3, Abuse). Counts live in Postgres so every server instance
 * shares them. Reuse a rule for checkout, webhooks and password reset as they land.
 */

type RateLimitRule = {
  /** Stable name, part of the stored key. */
  action: string;
  maximumHits: number;
  windowSeconds: number;
};

const FIFTEEN_MINUTES_IN_SECONDS = 15 * 60;
const ONE_HOUR_IN_SECONDS = 60 * 60;
const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
// About one call in a hundred also sweeps old rows; no scheduled job needed.
const CLEANUP_PROBABILITY = 0.01;

export const rateLimitRules = {
  // Per account: stops password guessing against one email from many addresses.
  signInPerEmail: { action: "sign-in:email", maximumHits: 10, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
  // Per address: stops one address trying many emails.
  signInPerIpAddress: { action: "sign-in:ip", maximumHits: 30, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
  createAccountPerIpAddress: { action: "create-account:ip", maximumHits: 5, windowSeconds: ONE_HOUR_IN_SECONDS },
  forgotPasswordPerEmail: { action: "forgot-password:email", maximumHits: 3, windowSeconds: ONE_HOUR_IN_SECONDS },
  forgotPasswordPerIpAddress: { action: "forgot-password:ip", maximumHits: 10, windowSeconds: ONE_HOUR_IN_SECONDS },
  resetPasswordPerIpAddress: { action: "reset-password:ip", maximumHits: 10, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
  // Each checkout creates a Razorpay order; this stops anyone flooding the account with them.
  checkoutPerUser: { action: "checkout:user", maximumHits: 10, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
  // Generous: Razorpay retries, and many real payments may land at once.
  webhookPerIpAddress: { action: "webhook:ip", maximumHits: 600, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
  // Changing a password checks the current one, so it is a guessing target too.
  changePasswordPerUser: { action: "change-password:user", maximumHits: 5, windowSeconds: FIFTEEN_MINUTES_IN_SECONDS },
} satisfies Record<string, RateLimitRule>;

export type RateLimitResult = { isAllowed: true } | { isAllowed: false; retryAfterSeconds: number };

function hashKey(rule: RateLimitRule, identifier: string): string {
  return createHash("sha256").update(`${rule.action}:${identifier.toLowerCase()}`).digest("hex");
}

/** Counts this attempt and says whether it is within the limit. */
export async function consumeRateLimit(rule: RateLimitRule, identifier: string): Promise<RateLimitResult> {
  const bucket = await recordRateLimitHit(hashKey(rule, identifier), rule.windowSeconds);

  if (Math.random() < CLEANUP_PROBABILITY) {
    // Fire and forget: a failed sweep must never fail the visitor's request.
    deleteRateLimitBucketsOlderThan(new Date(Date.now() - ONE_DAY_IN_MILLISECONDS)).catch((error) =>
      console.error("Rate limit clean-up failed", error),
    );
  }

  if (bucket.hitCount <= rule.maximumHits) return { isAllowed: true };
  const windowEndsAt = bucket.windowStartedAt.getTime() + rule.windowSeconds * 1000;
  return { isAllowed: false, retryAfterSeconds: Math.max(1, Math.ceil((windowEndsAt - Date.now()) / 1000)) };
}

/**
 * The visitor's IP address. On Vercel, x-real-ip and x-forwarded-for are set
 * by the platform, not the browser. Elsewhere they can be forged, so never use
 * this for anything but rate limiting.
 */
export function getClientIpAddress(requestHeaders: Headers): string {
  return (
    requestHeaders.get("x-real-ip") ??
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** "Try again in 12 minutes." */
export function formatRetryAfter(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return minutes <= 1 ? "Try again in a minute." : `Try again in ${minutes} minutes.`;
}
