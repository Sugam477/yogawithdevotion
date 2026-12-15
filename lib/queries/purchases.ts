import { db } from "@/lib/db";

export async function hasCompletedCoursePurchase(userId: string, courseId: string) {
  const purchase = await db.purchase.findFirst({
    where: { userId, courseId, status: "COMPLETED" },
    select: { id: true },
  });
  return Boolean(purchase);
}

export async function hasCompletedPdfProgramPurchase(userId: string, pdfProgramId: string) {
  const purchase = await db.purchase.findFirst({
    where: { userId, pdfProgramId, status: "COMPLETED" },
    select: { id: true },
  });
  return Boolean(purchase);
}

export const ADMIN_SALES_PAGE_SIZE = 25;

const OWNED_COURSES_LIMIT = 100;
const OWNED_PDF_PROGRAMS_LIMIT = 100;

/** The PDF programs a user has bought, newest first — for their downloads list. */
export async function getOwnedPdfPrograms(userId: string) {
  const purchases = await db.purchase.findMany({
    where: { userId, status: "COMPLETED", pdfProgramId: { not: null } },
    orderBy: { createdAt: "desc" },
    distinct: ["pdfProgramId"],
    take: OWNED_PDF_PROGRAMS_LIMIT,
    select: { pdfProgram: { select: { id: true, title: true, coverImageUrl: true, coverImageFraming: true, fileSizeInBytes: true } } },
  });
  return purchases.flatMap((purchase) => (purchase.pdfProgram ? [purchase.pdfProgram] : []));
}

/**
 * The published courses a user has bought, with lesson and completion counts —
 * three queries in all, however many courses they own.
 */
export async function getOwnedCoursesWithProgress(userId: string) {
  const purchases = await db.purchase.findMany({
    where: { userId, status: "COMPLETED", course: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    distinct: ["courseId"],
    take: OWNED_COURSES_LIMIT,
    select: {
      course: {
        select: { id: true, slug: true, title: true, thumbnailUrl: true, thumbnailFraming: true, _count: { select: { lessons: true } } },
      },
    },
  });
  // The filter above guarantees a course; this narrows the type for TypeScript.
  const courses = purchases.flatMap((purchase) => (purchase.course ? [purchase.course] : []));
  const courseIds = courses.map((course) => course.id);

  const [firstLessons, completedRows] = await Promise.all([
    db.lesson.findMany({
      where: { courseId: { in: courseIds } },
      orderBy: [{ courseId: "asc" }, { position: "asc" }],
      distinct: ["courseId"],
      select: { id: true, courseId: true },
    }),
    db.lessonProgress.findMany({
      where: { userId, completedAt: { not: null }, lesson: { courseId: { in: courseIds } } },
      select: { lesson: { select: { courseId: true } } },
    }),
  ]);

  const firstLessonIdByCourseId = new Map(firstLessons.map((lesson) => [lesson.courseId, lesson.id]));
  const completedCountByCourseId = new Map<string, number>();
  for (const row of completedRows) {
    const courseId = row.lesson.courseId;
    completedCountByCourseId.set(courseId, (completedCountByCourseId.get(courseId) ?? 0) + 1);
  }

  return courses.map((course) => ({
    id: course.id,
    slug: course.slug,
    title: course.title,
    thumbnailUrl: course.thumbnailUrl,
    thumbnailFraming: course.thumbnailFraming,
    lessonCount: course._count.lessons,
    completedLessonCount: completedCountByCourseId.get(course.id) ?? 0,
    firstLessonId: firstLessonIdByCourseId.get(course.id) ?? null,
  }));
}

/** Every purchase, newest first, with who bought what. */
export async function getSalesForAdmin(pageNumber: number) {
  const [purchases, totalPurchaseCount] = await db.$transaction([
    db.purchase.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (pageNumber - 1) * ADMIN_SALES_PAGE_SIZE,
      take: ADMIN_SALES_PAGE_SIZE,
      select: {
        id: true,
        amountInSmallestUnit: true,
        currency: true,
        provider: true,
        status: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true } },
        pdfProgram: { select: { id: true, title: true } },
        sessionType: { select: { title: true } },
      },
    }),
    db.purchase.count(),
  ]);
  return {
    purchases,
    totalPurchaseCount,
    pageCount: Math.max(1, Math.ceil(totalPurchaseCount / ADMIN_SALES_PAGE_SIZE)),
  };
}

/** Completed sales per currency since a date — summed by the database, not in JavaScript. */
export async function getSalesTotals(since?: Date) {
  const totals = await db.purchase.groupBy({
    by: ["currency"],
    where: { status: "COMPLETED", ...(since ? { createdAt: { gte: since } } : {}) },
    _sum: { amountInSmallestUnit: true },
    _count: { _all: true },
    orderBy: { currency: "asc" },
  });
  return totals.map((total) => ({
    currency: total.currency,
    amountInSmallestUnit: total._sum.amountInSmallestUnit ?? 0,
    saleCount: total._count._all,
  }));
}

/** The overview's "Recent sales" list: confirmed payments only. */
export async function getRecentCompletedSales(limit: number) {
  return db.purchase.findMany({
    where: { status: "COMPLETED" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
    select: {
      id: true,
      amountInSmallestUnit: true,
      currency: true,
      createdAt: true,
      user: { select: { id: true, name: true, email: true } },
      course: { select: { title: true } },
      pdfProgram: { select: { title: true } },
      sessionType: { select: { title: true } },
    },
  });
}

export type RefundResult =
  | { outcome: "refunded"; calBookingUidToCancel: string | null }
  | { outcome: "already-refunded" | "partial-refund" | "unknown-payment" };

/**
 * Records a full Razorpay refund: the purchase stops granting access (every
 * check reads status COMPLETED) and a paid session can never be booked again.
 * A partial refund changes nothing, so the student keeps what they paid for;
 * the admin decides. Idempotent: a retried webhook finds it already refunded.
 */
export async function recordFullRefund(refund: {
  providerPaymentId: string;
  totalRefundedInSmallestUnit: number;
}): Promise<RefundResult> {
  return db.$transaction(async (transaction) => {
    const purchase = await transaction.purchase.findUnique({
      where: { providerPaymentId: refund.providerPaymentId },
      select: {
        id: true,
        amountInSmallestUnit: true,
        sessionBooking: { select: { id: true, status: true, calBookingUid: true } },
      },
    });
    if (!purchase) return { outcome: "unknown-payment" };
    if (refund.totalRefundedInSmallestUnit < purchase.amountInSmallestUnit) return { outcome: "partial-refund" };

    const { count } = await transaction.purchase.updateMany({
      where: { id: purchase.id, status: "COMPLETED" },
      data: { status: "REFUNDED" },
    });
    if (count === 0) return { outcome: "already-refunded" };

    const { sessionBooking } = purchase;
    if (!sessionBooking) return { outcome: "refunded", calBookingUidToCancel: null };

    await transaction.sessionBooking.update({
      where: { id: sessionBooking.id },
      data: { status: "REFUNDED" },
    });
    // A booked time is freed in Cal.com too, so the slot opens for someone else.
    return {
      outcome: "refunded",
      calBookingUidToCancel: sessionBooking.status === "SCHEDULED" ? sessionBooking.calBookingUid : null,
    };
  });
}
