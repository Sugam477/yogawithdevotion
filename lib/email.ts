import { env, isEmailSendingEnabled } from "@/lib/env";

/*
 * Transactional email through Resend's HTTP API — a plain fetch, no SDK.
 * Call it from after() so a slow email never holds up the visitor's response.
 */

const RESEND_API_URL = "https://api.resend.com/emails";
const EMAIL_REQUEST_TIMEOUT_MILLISECONDS = 10_000;

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export async function sendEmail(email: Email): Promise<void> {
  if (!isEmailSendingEnabled) {
    if (process.env.NODE_ENV === "production") {
      console.error(`Email not sent (RESEND_API_KEY is not set): "${email.subject}"`);
      return;
    }
    // Local development: print it, so flows like password reset can be tried without Resend.
    console.info(`\n── Email (not sent: no RESEND_API_KEY) ──\nTo: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n──\n`);
    return;
  }

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.EMAIL_FROM, ...email }),
    signal: AbortSignal.timeout(EMAIL_REQUEST_TIMEOUT_MILLISECONDS),
  });
  if (!response.ok) {
    // The body says why (bad sender domain, quota) and never contains secrets.
    throw new Error(`Resend rejected the email (${response.status}): ${await response.text()}`);
  }
}

/** Escapes text placed inside an HTML email. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
