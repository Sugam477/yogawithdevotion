import { NextResponse, after } from "next/server";
import { fulfilCheckoutOrder } from "@/lib/queries/checkout-orders";
import { consumeRateLimit, getClientIpAddress, rateLimitRules } from "@/lib/rate-limit";
import { isRazorpayWebhookSignatureValid, razorpayWebhookSchema } from "@/lib/razorpay";
import { sendPurchaseReceipt } from "@/lib/receipts";

/*
 * Razorpay calls this when a payment succeeds. It is the only place a Purchase
 * is created (CLAUDE.md §5). Order: rate-limit → verify signature → parse →
 * fulfil idempotently. A 5xx makes Razorpay retry, so only return one when a
 * retry could succeed.
 */

const MAXIMUM_BODY_LENGTH = 1_000_000;
// Events that mean "money captured". Both may arrive for one payment; fulfilment is idempotent.
const PAYMENT_CAPTURED_EVENTS = new Set(["order.paid", "payment.captured"]);

export async function POST(request: Request) {
  const rateLimit = await consumeRateLimit(rateLimitRules.webhookPerIpAddress, getClientIpAddress(request.headers));
  if (!rateLimit.isAllowed) return jsonResponse({ error: "Too many requests" }, 429);

  const rawBody = await request.text();
  if (rawBody.length > MAXIMUM_BODY_LENGTH) return jsonResponse({ error: "Payload too large" }, 413);

  // The signature covers the exact bytes received, so it is checked before parsing.
  if (!isRazorpayWebhookSignatureValid(rawBody, request.headers.get("x-razorpay-signature"))) {
    // Usually a mismatch between RAZORPAY_WEBHOOK_SECRET and the secret saved in Razorpay's dashboard.
    console.warn("Razorpay webhook rejected: invalid signature");
    return jsonResponse({ error: "Invalid signature" }, 401);
  }

  let parsedWebhook;
  try {
    parsedWebhook = razorpayWebhookSchema.safeParse(JSON.parse(rawBody));
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400);
  }
  if (!parsedWebhook.success) return jsonResponse({ error: "Unexpected payload" }, 400);

  const { event, payload } = parsedWebhook.data;
  const payment = payload.payment?.entity;
  // Events we don't act on are acknowledged, or Razorpay would keep retrying them.
  if (!PAYMENT_CAPTURED_EVENTS.has(event) || !payment?.order_id || payment.status !== "captured") {
    return jsonResponse({ status: "ignored" }, 200);
  }

  try {
    const result = await fulfilCheckoutOrder({
      providerOrderId: payment.order_id,
      providerPaymentId: payment.id,
      amountInSmallestUnit: payment.amount,
      currency: payment.currency,
    });
    // Only the first delivery sends a receipt; retries and duplicate events don't.
    if (result === "fulfilled") {
      after(() =>
        sendPurchaseReceipt(payment.id).catch((error) => console.error("Receipt email failed", error)),
      );
    }
    if (result === "amount-mismatch" || result === "unknown-order") {
      // Signed by Razorpay but not ours to grant: log for the admin, and don't ask for retries.
      console.error(`Razorpay webhook not fulfilled (${result})`, { orderId: payment.order_id, paymentId: payment.id });
    }
    return jsonResponse({ status: result }, 200);
  } catch (error) {
    console.error("Razorpay webhook fulfilment failed", error);
    return jsonResponse({ error: "Temporary failure" }, 500);
  }
}

function jsonResponse(body: Record<string, string>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
