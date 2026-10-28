import { formatDate } from "@/lib/dates";
import { escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { formatInr, formatUsd } from "@/lib/money";
import { getPurchaseReceiptDetails } from "@/lib/queries/checkout-orders";

/*
 * The "thank you, here is your receipt" email. Sent from after() in the
 * payment webhook, so it never delays Razorpay's response. Never sent from the
 * browser's success page: only a verified payment earns a receipt.
 */

function toAbsoluteUrl(path: string): string {
  return new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();
}

export async function sendPurchaseReceipt(providerPaymentId: string): Promise<void> {
  const purchase = await getPurchaseReceiptDetails(providerPaymentId);
  if (!purchase) return;

  const productTitle =
    purchase.course?.title ?? purchase.pdfProgram?.title ?? purchase.sessionType?.title ?? "Your purchase";
  const amount =
    purchase.currency === "INR" ? formatInr(purchase.amountInSmallestUnit) : formatUsd(purchase.amountInSmallestUnit);
  const accessUrl = toAbsoluteUrl("/my-practice");
  const accessLabel = purchase.course
    ? "Start the course"
    : purchase.pdfProgram
      ? "Download your PDF"
      : "Choose your session time";
  const greeting = purchase.user.name ? `Hello ${purchase.user.name},` : "Hello,";
  const receiptLines = [
    `Item: ${productTitle}`,
    `Amount paid: ${amount}`,
    `Date: ${formatDate(purchase.createdAt)}`,
    `Payment reference: ${purchase.providerPaymentId}`,
  ];
  const keepNote = purchase.sessionType
    ? "Your session is paid for. Sign in any time to pick or change your time."
    : "It's yours to keep — sign in any time to come back to it.";

  await sendEmail({
    to: purchase.user.email,
    subject: `Your receipt: ${productTitle}`,
    text: [greeting, "Thank you for your purchase.", receiptLines.join("\n"), `${accessLabel}: ${accessUrl}`, keepNote].join(
      "\n\n",
    ),
    html: [
      `<p>${escapeHtml(greeting)}</p>`,
      "<p>Thank you for your purchase.</p>",
      `<p>${receiptLines.map(escapeHtml).join("<br>")}</p>`,
      `<p><a href="${escapeHtml(accessUrl)}">${escapeHtml(accessLabel)}</a></p>`,
      `<p>${escapeHtml(keepNote)}</p>`,
    ].join(""),
  });
}
