import { CheckCircle2, LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderStatusRefresher } from "@/components/student/OrderStatusRefresher";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { PageLoading } from "@/components/ui/loading/PageLoading";
import { STUDENT_HOME_PATH, requireSignedInUserOrRedirect } from "@/lib/entitlements";
import { getCheckoutOrderForUser } from "@/lib/queries/checkout-orders";
import { recordIdSchema } from "@/lib/validations/course";

export const metadata: Metadata = { title: "Your order" };

/**
 * Where Razorpay Checkout sends the buyer. Landing here proves nothing
 * (CLAUDE.md §5): it only shows what the webhook has already recorded.
 */
// Reading the session is request-time work: its own boundary keeps navigation here instant.
export default function OrderPage({ params }: PageProps<"/my-practice/orders/[orderId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <OrderContent params={params} />
    </Suspense>
  );
}

async function OrderContent({ params }: Pick<PageProps<"/my-practice/orders/[orderId]">, "params">) {
  const user = await requireSignedInUserOrRedirect();
  const parsedOrderId = recordIdSchema.safeParse((await params).orderId);
  if (!parsedOrderId.success) notFound();
  // Scoped to the signed-in user, so nobody can look at someone else's order.
  const order = await getCheckoutOrderForUser(parsedOrderId.data, user.id);
  if (!order) notFound();

  const productTitle = order.course?.title ?? order.pdfProgram?.title ?? order.sessionType?.title ?? "your purchase";
  const firstLessonId = order.course?.lessons[0]?.id;
  const nextStep = order.course
    ? firstLessonId
      ? { href: `/my-practice/courses/${order.course.slug}/${firstLessonId}`, label: "Start the course" }
      : { href: STUDENT_HOME_PATH, label: "Go to My practice" }
    : order.pdfProgram
      ? { href: `/api/pdf-programs/${order.pdfProgram.id}/download`, label: "Download the PDF" }
      : order.sessionBooking
        ? { href: `/my-practice/sessions/${order.sessionBooking.id}`, label: "Choose your time" }
        : { href: STUDENT_HOME_PATH, label: "Go to My practice" };
  const paidMessage = order.sessionType ? "is paid for. Now pick a time that suits you." : "is yours to keep.";

  return (
    <Container className="py-12 md:py-20">
      <Card className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
        {order.status === "PAID" ? (
          <>
            <span className="grid size-14 place-items-center rounded-full bg-green-soft text-green-ink">
              <CheckCircle2 size={26} aria-hidden />
            </span>
            <h1 className="font-display text-3xl text-ink md:text-4xl">Thank you!</h1>
            <p className="text-muted">
              Your payment is confirmed. <strong className="text-ink">{productTitle}</strong> {paidMessage}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={nextStep.href}>{nextStep.label}</ButtonLink>
              <ButtonLink href={STUDENT_HOME_PATH} variant="outline">
                My practice
              </ButtonLink>
            </div>
          </>
        ) : (
          <>
            <OrderStatusRefresher />
            <span className="grid size-14 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
              <LoaderCircle size={26} className="animate-spin" aria-hidden />
            </span>
            <h1 className="font-display text-3xl text-ink md:text-4xl">Confirming your payment</h1>
            <p role="status" className="text-muted">
              This usually takes a few seconds. This page updates by itself — please keep it open.
            </p>
            <p className="text-sm text-faint">
              If it takes longer, your access will still appear in My practice once the payment is confirmed.
            </p>
          </>
        )}
      </Card>
    </Container>
  );
}
