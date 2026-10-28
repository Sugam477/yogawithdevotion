import type { Currency, PaymentProvider } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

export type CheckoutProduct = { courseId: string } | { pdfProgramId: string } | { sessionTypeId: string };

export async function createCheckoutOrder(input: {
  userId: string;
  product: CheckoutProduct;
  amountInSmallestUnit: number;
  currency: Currency;
  provider: PaymentProvider;
  providerOrderId: string;
}) {
  const { product, ...fields } = input;
  return db.checkoutOrder.create({ data: { ...fields, ...product }, select: { id: true } });
}

/** One order, only if it belongs to this user — for the "payment received" page. */
export async function getCheckoutOrderForUser(checkoutOrderId: string, userId: string) {
  return db.checkoutOrder.findFirst({
    where: { id: checkoutOrderId, userId },
    select: {
      id: true,
      status: true,
      course: { select: { slug: true, title: true, lessons: { orderBy: { position: "asc" }, take: 1, select: { id: true } } } },
      pdfProgram: { select: { id: true, title: true } },
      sessionType: { select: { title: true } },
      sessionBooking: { select: { id: true } },
    },
  });
}

export type FulfilmentResult = "fulfilled" | "already-fulfilled" | "unknown-order" | "amount-mismatch";

/**
 * Turns a paid order into a Purchase, exactly once, in one transaction. Safe
 * to call for every retried or duplicated webhook: the order flips from
 * CREATED to PAID only once, and the purchase is keyed by the unique payment id.
 * A paid session also gets its SessionBooking here, keyed by the purchase.
 */
export async function fulfilCheckoutOrder(payment: {
  providerOrderId: string;
  providerPaymentId: string;
  amountInSmallestUnit: number;
  currency: string;
}): Promise<FulfilmentResult> {
  return db.$transaction(async (transaction) => {
    const order = await transaction.checkoutOrder.findUnique({
      where: { providerOrderId: payment.providerOrderId },
      select: {
        id: true,
        userId: true,
        courseId: true,
        pdfProgramId: true,
        sessionTypeId: true,
        amountInSmallestUnit: true,
        currency: true,
        provider: true,
        status: true,
      },
    });
    if (!order) return "unknown-order";
    // The amount we asked for is what must have been paid, to the paisa.
    if (order.amountInSmallestUnit !== payment.amountInSmallestUnit || order.currency !== payment.currency) {
      return "amount-mismatch";
    }

    const { count } = await transaction.checkoutOrder.updateMany({
      where: { id: order.id, status: "CREATED" },
      data: { status: "PAID" },
    });

    const purchase = await transaction.purchase.upsert({
      where: { providerPaymentId: payment.providerPaymentId },
      create: {
        userId: order.userId,
        courseId: order.courseId,
        pdfProgramId: order.pdfProgramId,
        sessionTypeId: order.sessionTypeId,
        amountInSmallestUnit: order.amountInSmallestUnit,
        currency: order.currency,
        provider: order.provider,
        providerPaymentId: payment.providerPaymentId,
        status: "COMPLETED",
      },
      update: {},
      select: { id: true },
    });

    if (order.sessionTypeId) {
      await transaction.sessionBooking.upsert({
        where: { purchaseId: purchase.id },
        create: {
          userId: order.userId,
          sessionTypeId: order.sessionTypeId,
          purchaseId: purchase.id,
          checkoutOrderId: order.id,
        },
        update: {},
      });
    }

    return count === 1 ? "fulfilled" : "already-fulfilled";
  });
}

/** What a receipt email needs about one purchase, found by its unique payment id. */
export async function getPurchaseReceiptDetails(providerPaymentId: string) {
  return db.purchase.findUnique({
    where: { providerPaymentId },
    select: {
      amountInSmallestUnit: true,
      currency: true,
      providerPaymentId: true,
      createdAt: true,
      user: { select: { email: true, name: true } },
      course: { select: { slug: true, title: true } },
      pdfProgram: { select: { title: true } },
      sessionType: { select: { title: true } },
    },
  });
}
