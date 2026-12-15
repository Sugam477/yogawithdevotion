import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { env } from "@/lib/env";

/*
 * Razorpay over its REST API — a plain fetch, no SDK. Server-only: it uses
 * the key secret. Every call has a timeout (CLAUDE.md §3, Load).
 */

const RAZORPAY_API_URL = "https://api.razorpay.com/v1";
const RAZORPAY_REQUEST_TIMEOUT_MILLISECONDS = 10_000;

const razorpayOrderSchema = z.object({
  id: z.string().startsWith("order_"),
  amount: z.number().int(),
  currency: z.string(),
});

function getBasicAuthorization(): string {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) throw new Error("Razorpay is not configured");
  return `Basic ${Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64")}`;
}

/** Creates the order the Checkout popup pays. The amount is in paise, read from our database. */
export async function createRazorpayOrder(input: {
  amountInPaise: number;
  receipt: string;
  notes: Record<string, string>;
}) {
  const response = await fetch(`${RAZORPAY_API_URL}/orders`, {
    method: "POST",
    headers: { Authorization: getBasicAuthorization(), "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: input.amountInPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes,
    }),
    signal: AbortSignal.timeout(RAZORPAY_REQUEST_TIMEOUT_MILLISECONDS),
  });
  if (!response.ok) {
    // Razorpay's error body explains the cause and contains no secrets; it is logged, never shown.
    throw new Error(`Razorpay order creation failed (${response.status}): ${await response.text()}`);
  }
  return razorpayOrderSchema.parse(await response.json());
}

/**
 * True only if the body was signed with our webhook secret. Compared in
 * constant time, so the response timing reveals nothing about the signature.
 */
export function isRazorpayWebhookSignatureValid(rawBody: string, signature: string | null): boolean {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !signature) return false;
  const expectedSignature = createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  const expected = Buffer.from(expectedSignature, "utf8");
  const received = Buffer.from(signature, "utf8");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/** The parts of a webhook we act on. Anything else in the payload is ignored. */
export const razorpayWebhookSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z
      .object({
        entity: z.object({
          id: z.string().startsWith("pay_"),
          order_id: z.string().startsWith("order_").nullable(),
          amount: z.number().int(),
          currency: z.string(),
          status: z.string(),
          // Everything refunded on this payment so far, across partial refunds.
          amount_refunded: z.number().int().nonnegative().optional(),
        }),
      })
      .optional(),
    // Present on refund.* events.
    refund: z
      .object({
        entity: z.object({
          id: z.string().startsWith("rfnd_"),
          payment_id: z.string().startsWith("pay_"),
          amount: z.number().int().positive(),
          status: z.string(),
        }),
      })
      .optional(),
  }),
});
