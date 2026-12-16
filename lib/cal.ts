import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { env } from "@/lib/env";

/*
 * Cal.com over its REST API and webhooks — a plain fetch, no SDK. Server-only:
 * it uses the API key and webhook secret. Every call has a timeout (CLAUDE.md §3, Load).
 */

const CAL_API_URL = "https://api.cal.com/v2";
// Cal.com versions its API by header; this is the version the cancel endpoint below follows.
const CAL_BOOKINGS_API_VERSION = "2024-08-13";
const CAL_REQUEST_TIMEOUT_MILLISECONDS = 10_000;

/** The metadata key a paid session's booking link carries, and the webhook reads back. */
export const SESSION_BOOKING_METADATA_KEY = "sessionBookingId";

/**
 * True only if the body was signed with our webhook secret (Cal.com sends an
 * HMAC-SHA256 of the raw body in x-cal-signature-256). Constant-time comparison.
 */
export function isCalWebhookSignatureValid(rawBody: string, signature: string | null): boolean {
  if (!env.CAL_WEBHOOK_SECRET || !signature) return false;
  const expectedSignature = createHmac("sha256", env.CAL_WEBHOOK_SECRET).update(rawBody).digest("hex");
  const expected = Buffer.from(expectedSignature, "utf8");
  const received = Buffer.from(signature, "utf8");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/** The parts of a booking webhook we act on. Anything else in the payload is ignored. */
export const calWebhookSchema = z.object({
  triggerEvent: z.string(),
  payload: z
    .object({
      // The event type's slug, e.g. "sound-healing".
      type: z.string().optional(),
      uid: z.string().min(1).optional(),
      startTime: z.iso.datetime({ offset: true }).optional(),
      metadata: z.record(z.string(), z.unknown()).nullish(),
      // Set on a rescheduled booking: the uid of the booking it replaces.
      rescheduleUid: z.string().nullish(),
      fromReschedule: z.string().nullish(),
    })
    .optional(),
});

export type CalBookingPayload = NonNullable<z.infer<typeof calWebhookSchema>["payload"]>;

/** The session id our booking link put in the booking's metadata, if it is there and well-formed. */
export function readSessionBookingId(payload: CalBookingPayload): string | null {
  const value = payload.metadata?.[SESSION_BOOKING_METADATA_KEY];
  return typeof value === "string" && value.length > 0 && value.length <= 64 ? value : null;
}

/**
 * Cancels a Cal.com booking, with a reason the guest sees in their email.
 * Returns false when the API key isn't set, so the caller can log instead.
 */
export async function cancelCalBooking(bookingUid: string, cancellationReason: string): Promise<boolean> {
  if (!env.CAL_API_KEY) return false;
  const response = await fetch(`${CAL_API_URL}/bookings/${encodeURIComponent(bookingUid)}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.CAL_API_KEY}`,
      "cal-api-version": CAL_BOOKINGS_API_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ cancellationReason }),
    signal: AbortSignal.timeout(CAL_REQUEST_TIMEOUT_MILLISECONDS),
  });
  if (response.status === 404) {
    // Already deleted in Cal.com: nothing left to cancel. Failing here would
    // only make Cal.com retry the webhook forever.
    console.warn("Cal.com booking to cancel was not found", { bookingUid });
    return true;
  }
  if (!response.ok) {
    // Cal.com's error body explains the cause and contains no secrets; it is logged, never shown.
    throw new Error(`Cal.com booking cancellation failed (${response.status}): ${await response.text()}`);
  }
  return true;
}
