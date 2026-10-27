"use server";

import { randomBytes } from "node:crypto";
import { env } from "@/lib/env";
import { getCurrentUser, ownsCourse, ownsPdfProgram } from "@/lib/entitlements";
import { createCheckoutOrder } from "@/lib/queries/checkout-orders";
import { getPurchasableCourse } from "@/lib/queries/courses";
import { getPurchasablePdfProgram } from "@/lib/queries/pdf-programs";
import { createRazorpayOrder } from "@/lib/razorpay";
import { consumeRateLimit, formatRetryAfter, rateLimitRules } from "@/lib/rate-limit";
import { checkoutRequestSchema } from "@/lib/validations/checkout";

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

export async function startCheckoutAction(request: unknown): Promise<StartCheckoutResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "sign-in-required" };

  const parsedRequest = checkoutRequestSchema.safeParse(request);
  if (!parsedRequest.success) return { status: "unavailable", message: "That product isn't available." };
  if (!env.RAZORPAY_KEY_ID) return { status: "unavailable", message: UNAVAILABLE_MESSAGE };

  const rateLimit = await consumeRateLimit(rateLimitRules.checkoutPerUser, user.id);
  if (!rateLimit.isAllowed) {
    return { status: "unavailable", message: `Too many attempts. ${formatRetryAfter(rateLimit.retryAfterSeconds)}` };
  }

  const { productType, productId } = parsedRequest.data;
  const product =
    productType === "course" ? await getPurchasableCourse(productId) : await getPurchasablePdfProgram(productId);
  if (!product) return { status: "unavailable", message: "That product isn't available any more." };

  const isAlreadyOwned =
    productType === "course" ? await ownsCourse(user.id, product.id) : await ownsPdfProgram(user.id, product.id);
  if (isAlreadyOwned) return { status: "already-owned", href: "/my-practice" };

  try {
    const razorpayOrder = await createRazorpayOrder({
      amountInPaise: product.priceInPaise,
      // Razorpay caps receipts at 40 characters; this is for matching in their dashboard.
      receipt: `rcpt_${randomBytes(12).toString("hex")}`,
      notes: { userId: user.id, productType, productId: product.id },
    });
    const checkoutOrder = await createCheckoutOrder({
      userId: user.id,
      product: productType === "course" ? { courseId: product.id } : { pdfProgramId: product.id },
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
