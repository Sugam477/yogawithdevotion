"use server";

import { randomBytes } from "node:crypto";
import { env, isPaidSessionBookingEnabled } from "@/lib/env";
import { getCurrentUser, ownsCourse, ownsPdfProgram } from "@/lib/entitlements";
import { createCheckoutOrder, type CheckoutProduct } from "@/lib/queries/checkout-orders";
import { getPurchasableCourse } from "@/lib/queries/courses";
import { features } from "@/lib/features";
import { getPurchasablePdfProgram } from "@/lib/queries/pdf-programs";
import { getUnscheduledSessionBooking } from "@/lib/queries/session-bookings";
import { getPurchasableSessionType } from "@/lib/queries/session-types";
import { createRazorpayOrder } from "@/lib/razorpay";
import { consumeRateLimit, formatRetryAfter, rateLimitRules } from "@/lib/rate-limit";
import { checkoutRequestSchema, type CheckoutProductType } from "@/lib/validations/checkout";

/*
 * Step one of a purchase: create an order at the price in our database and
 * hand the browser what Razorpay Checkout needs. Nothing is granted here —
 * access comes only from the verified webhook (CLAUDE.md §5).
 */

export type StartCheckoutResult =
  | {
      status: "ready";
      checkoutOrderId: string;
      razorpayKeyId: string;
      razorpayOrderId: string;
      amountInPaise: number;
      productTitle: string;
      buyer: { name: string; email: string };
    }
  | { status: "sign-in-required" }
  | { status: "already-owned"; href: string }
  | { status: "unavailable"; message: string };

const UNAVAILABLE_MESSAGE = "Payments aren't available right now. Please try again later.";

function getPurchasableProduct(productType: CheckoutProductType, productId: string) {
  if (productType === "course") return getPurchasableCourse(productId);
  if (productType === "pdf-program") return getPurchasablePdfProgram(productId);
  return getPurchasableSessionType(productId);
}

function toCheckoutProduct(productType: CheckoutProductType, productId: string): CheckoutProduct {
  if (productType === "course") return { courseId: productId };
  if (productType === "pdf-program") return { pdfProgramId: productId };
  return { sessionTypeId: productId };
}

/**
 * Where to send a buyer instead of taking their money twice: the course or PDF
 * they own, or a session they paid for but haven't scheduled yet. Sessions can
 * otherwise be bought again and again.
 */
async function findExistingAccessHref(
  userId: string,
  productType: CheckoutProductType,
  productId: string,
): Promise<string | null> {
  if (productType === "course") return (await ownsCourse(userId, productId)) ? "/my-practice" : null;
  if (productType === "pdf-program") return (await ownsPdfProgram(userId, productId)) ? "/my-practice" : null;
  const unscheduledSession = await getUnscheduledSessionBooking(userId, productId);
  return unscheduledSession ? `/my-practice/sessions/${unscheduledSession.id}` : null;
}

export async function startCheckoutAction(request: unknown): Promise<StartCheckoutResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "sign-in-required" };

  const parsedRequest = checkoutRequestSchema.safeParse(request);
  if (!parsedRequest.success) return { status: "unavailable", message: "That product isn't available." };
  if (!env.RAZORPAY_KEY_ID) return { status: "unavailable", message: UNAVAILABLE_MESSAGE };
  // Taking money for a session nobody could then book would be worse than not selling it.
  if (parsedRequest.data.productType === "session" && !isPaidSessionBookingEnabled) {
    return { status: "unavailable", message: UNAVAILABLE_MESSAGE };
  }
  if (parsedRequest.data.productType === "pdf-program" && !features.pdfPrograms) {
    return { status: "unavailable", message: "That product isn't available." };
  }

  const rateLimit = await consumeRateLimit(rateLimitRules.checkoutPerUser, user.id);
  if (!rateLimit.isAllowed) {
    return { status: "unavailable", message: `Too many attempts. ${formatRetryAfter(rateLimit.retryAfterSeconds)}` };
  }

  const { productType, productId } = parsedRequest.data;
  const product = await getPurchasableProduct(productType, productId);
  if (!product) return { status: "unavailable", message: "That product isn't available any more." };

  const existingAccessHref = await findExistingAccessHref(user.id, productType, product.id);
  if (existingAccessHref) return { status: "already-owned", href: existingAccessHref };

  try {
    const razorpayOrder = await createRazorpayOrder({
      amountInPaise: product.priceInPaise,
      // Razorpay caps receipts at 40 characters; this is for matching in their dashboard.
      receipt: `rcpt_${randomBytes(12).toString("hex")}`,
      notes: { userId: user.id, productType, productId: product.id },
    });
    const checkoutOrder = await createCheckoutOrder({
      userId: user.id,
      product: toCheckoutProduct(productType, product.id),
      amountInSmallestUnit: product.priceInPaise,
      currency: "INR",
      provider: "RAZORPAY",
      providerOrderId: razorpayOrder.id,
    });

    return {
      status: "ready",
      checkoutOrderId: checkoutOrder.id,
      razorpayKeyId: env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amountInPaise: product.priceInPaise,
      productTitle: product.title,
      buyer: { name: user.name ?? "", email: user.email },
    };
  } catch (error) {
    console.error("Checkout could not start", error);
    return { status: "unavailable", message: UNAVAILABLE_MESSAGE };
  }
}
