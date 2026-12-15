import { brandColors } from "@/lib/brand-colors";
import { escapeHtml } from "@/lib/email";
import { env } from "@/lib/env";
import { SITE_NAME } from "@/lib/site-metadata";

/*
 * The one layout every transactional email uses: the wordmark, a heading,
 * short paragraphs, optional detail rows and one button. Table-based with
 * inline styles, because email clients ignore stylesheets and modern CSS.
 * Every value passed in is plain text and is escaped here.
 */

type BrandedEmail = {
  /** The grey line inbox lists show after the subject. */
  previewText: string;
  heading: string;
  paragraphs: string[];
  /** Label and value rows, e.g. a receipt. */
  details?: { label: string; value: string }[];
  action?: { label: string; url: string };
  /** Small print under the button. */
  closingNote?: string;
};

// Web fonts are unreliable in email; these are the closest safe stacks to the site's fonts.
const DISPLAY_FONT_STACK = "Georgia, 'Times New Roman', serif";
const BODY_FONT_STACK = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function renderDetailRows(details: NonNullable<BrandedEmail["details"]>): string {
  const rows = details
    .map(
      (detail) => `
        <tr>
          <td style="padding:8px 0;color:${brandColors.muted};font-size:14px;border-bottom:1px solid ${brandColors.line};">${escapeHtml(detail.label)}</td>
          <td style="padding:8px 0;color:${brandColors.ink};font-size:14px;font-weight:600;text-align:right;word-break:break-word;border-bottom:1px solid ${brandColors.line};">${escapeHtml(detail.value)}</td>
        </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;border-collapse:collapse;">${rows}</table>`;
}

function renderActionButton(action: NonNullable<BrandedEmail["action"]>): string {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
      <tr>
        <td style="border-radius:999px;background:${brandColors.saffron};">
          <a href="${escapeHtml(action.url)}" style="display:inline-block;padding:14px 28px;font-family:${BODY_FONT_STACK};font-size:15px;font-weight:700;color:${brandColors.onSaffron};text-decoration:none;border-radius:999px;">${escapeHtml(action.label)}</a>
        </td>
      </tr>
    </table>`;
}

export function renderBrandedEmail(email: BrandedEmail): { html: string; text: string } {
  const siteUrl = env.NEXT_PUBLIC_SITE_URL;
  const siteHost = new URL(siteUrl).host;

  const paragraphsHtml = email.paragraphs
    .map((paragraph) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${brandColors.muted};">${escapeHtml(paragraph)}</p>`)
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(email.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${brandColors.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(email.previewText)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${brandColors.background};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:${BODY_FONT_STACK};">
          <tr>
            <td style="padding:0 8px 24px;font-family:${DISPLAY_FONT_STACK};font-size:24px;line-height:40px;color:${brandColors.ink};">
              <img src="${escapeHtml(new URL("/brand/mark-email.png", siteUrl).href)}" width="40" height="40" alt="" style="display:inline-block;vertical-align:middle;margin-right:10px;border:0;">
              <span style="vertical-align:middle;">Yoga with <em style="color:${brandColors.saffronInk};">Devotion</em></span>
            </td>
          </tr>
          <tr>
            <td style="background:${brandColors.surface};border:1px solid ${brandColors.line};border-radius:16px;padding:32px 28px;">
              <h1 style="margin:0 0 20px;font-family:${DISPLAY_FONT_STACK};font-size:28px;font-weight:400;line-height:1.2;color:${brandColors.ink};">${escapeHtml(email.heading)}</h1>
              ${paragraphsHtml}
              ${email.details ? renderDetailRows(email.details) : ""}
              ${email.action ? renderActionButton(email.action) : ""}
              ${email.closingNote ? `<p style="margin:0;font-size:13px;line-height:1.6;color:${brandColors.faint};">${escapeHtml(email.closingNote)}</p>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:24px 8px 0;font-size:12px;line-height:1.6;color:${brandColors.faint};">
              ${escapeHtml(SITE_NAME)} · <a href="${escapeHtml(siteUrl)}" style="color:${brandColors.saffronInk};text-decoration:none;">${escapeHtml(siteHost)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    email.heading,
    ...email.paragraphs,
    ...(email.details ? [email.details.map((detail) => `${detail.label}: ${detail.value}`).join("\n")] : []),
    ...(email.action ? [`${email.action.label}: ${email.action.url}`] : []),
    ...(email.closingNote ? [email.closingNote] : []),
    `${SITE_NAME} · ${siteUrl}`,
  ].join("\n\n");

  return { html, text };
}
