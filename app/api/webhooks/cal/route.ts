import { NextResponse } from "next/server";
import { cancelCalBooking, calWebhookSchema, isCalWebhookSignatureValid, readSessionBookingId } from "@/lib/cal";
import { decideCalBooking } from "@/lib/entitlements";
import { moveSessionBookingToRescheduledBooking, releaseSessionBooking } from "@/lib/queries/session-bookings";
import { consumeRateLimit, getClientIpAddress, rateLimitRules } from "@/lib/rate-limit";

/*
 * Cal.com calls this for every booking. A booking of a paid session's event
 * type must claim a session the student already paid for (lib/entitlements.ts,
 * decideCalBooking); anything else is cancelled. Order: rate-limit → verify
 * signature → parse → act idempotently. A 5xx makes Cal.com retry, so only
 * return one when a retry could succeed.
 */

const MAXIMUM_BODY_LENGTH = 1_000_000;
const UNPAID_BOOKING_REASON =
  "Sessions are booked after payment on the YogaWithDevotion website. Please book there — your time slot is free again.";

export async function POST(request: Request) {
  const rateLimit = await consumeRateLimit(rateLimitRules.webhookPerIpAddress, getClientIpAddress(request.headers));
  if (!rateLimit.isAllowed) return jsonResponse({ error: "Too many requests" }, 429);

  const rawBody = await request.text();
  if (rawBody.length > MAXIMUM_BODY_LENGTH) return jsonResponse({ error: "Payload too large" }, 413);

  // The signature covers the exact bytes received, so it is checked before parsing.
  if (!isCalWebhookSignatureValid(rawBody, request.headers.get("x-cal-signature-256"))) {
    // Usually a mismatch between CAL_WEBHOOK_SECRET and the secret saved in Cal.com's webhook settings.
    console.warn("Cal.com webhook rejected: invalid signature");
    return jsonResponse({ error: "Invalid signature" }, 401);
  }

  let parsedWebhook;
  try {
    parsedWebhook = calWebhookSchema.safeParse(JSON.parse(rawBody));
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400);
  }
  if (!parsedWebhook.success) return jsonResponse({ error: "Unexpected payload" }, 400);

  const { triggerEvent, payload } = parsedWebhook.data;
  try {
    if (triggerEvent === "BOOKING_CREATED" && payload?.type && payload.uid && payload.startTime) {
      return await handleBookingCreated({
        eventSlug: payload.type,
        calBookingUid: payload.uid,
        startsAt: new Date(payload.startTime),
        sessionBookingId: readSessionBookingId(payload),
      });
    }
    if (triggerEvent === "BOOKING_RESCHEDULED" && payload?.type && payload.uid && payload.startTime) {
      return await handleBookingRescheduled({
        eventSlug: payload.type,
        calBookingUid: payload.uid,
        previousCalBookingUid: payload.rescheduleUid ?? payload.fromReschedule ?? null,
        startsAt: new Date(payload.startTime),
        sessionBookingId: readSessionBookingId(payload),
      });
    }
    if (triggerEvent === "BOOKING_CANCELLED" && payload?.uid) {
      await releaseSessionBooking(payload.uid);
      return jsonResponse({ status: "released" }, 200);
    }
  } catch (error) {
    console.error("Cal.com webhook failed", error);
    return jsonResponse({ error: "Temporary failure" }, 500);
  }

  // Pings and events we don't act on are acknowledged, or Cal.com would keep retrying them.
  return jsonResponse({ status: "ignored" }, 200);
}

async function handleBookingCreated(calBooking: {
  eventSlug: string;
  calBookingUid: string;
  startsAt: Date;
  sessionBookingId: string | null;
}) {
  const decision = await decideCalBooking(calBooking);
  if (decision.verdict === "not-a-paid-session") return jsonResponse({ status: "ignored" }, 200);
  if (decision.verdict === "allowed") return jsonResponse({ status: decision.claimResult }, 200);

  // Booked straight on Cal.com, or a second booking for one payment: free the slot again.
  const isCancelled = await cancelCalBooking(calBooking.calBookingUid, UNPAID_BOOKING_REASON);
  if (!isCancelled) {
    console.error("Unpaid Cal.com booking could not be cancelled: CAL_API_KEY is not set", {
      calBookingUid: calBooking.calBookingUid,
    });
  }
  return jsonResponse({ status: isCancelled ? "cancelled-unpaid" : "unpaid-not-cancelled" }, 200);
}

/**
 * A rescheduled booking keeps its paid session. It is never cancelled here:
 * a reschedule always starts from a booking that was allowed in the first place.
 */
async function handleBookingRescheduled(calBooking: {
  eventSlug: string;
  calBookingUid: string;
  previousCalBookingUid: string | null;
  startsAt: Date;
  sessionBookingId: string | null;
}) {
  if (calBooking.previousCalBookingUid) {
    const isMoved = await moveSessionBookingToRescheduledBooking({
      previousCalBookingUid: calBooking.previousCalBookingUid,
      calBookingUid: calBooking.calBookingUid,
      startsAt: calBooking.startsAt,
    });
    if (isMoved) return jsonResponse({ status: "rescheduled" }, 200);
  }

  // The old booking's cancellation may have arrived first and freed the session: claim it again.
  const decision = await decideCalBooking(calBooking);
  if (decision.verdict === "allowed") return jsonResponse({ status: "rescheduled" }, 200);
  if (decision.verdict === "unpaid") {
    console.warn("Rescheduled Cal.com booking matched no paid session", {
      calBookingUid: calBooking.calBookingUid,
      previousCalBookingUid: calBooking.previousCalBookingUid,
    });
  }
  return jsonResponse({ status: "ignored" }, 200);
}

function jsonResponse(body: Record<string, string>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
