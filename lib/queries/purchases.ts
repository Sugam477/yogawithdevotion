import { db } from "@/lib/db";

export async function hasCompletedPurchase(userId: string, courseId: string) {
  const purchase = await db.purchase.findFirst({
    where: { userId, courseId, status: "COMPLETED" },
    select: { id: true },
  });
  return Boolean(purchase);
}
