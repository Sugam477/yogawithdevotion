# API Design — YogaWithDevotion

**Last updated:** 2026-12-15
**Related:** [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md)

---

## 1. Style

This app has no REST API for its own pages. Next.js gives three server entry points,
each used for a different job:
 
| Entry point | Used for | Why |
|---|---|---|
| **Server Components** | Reading data for pages | No API round trip: the page queries the DB on the server and sends HTML |
| **Server Actions** (`"use server"` in `lib/*-actions.ts`) | Every form and button that changes data | Same-origin POST with built-in CSRF protection, typed end to end |
| **Route Handlers** (`app/**/route.ts`) | Callers that are not our own pages: payment and booking webhooks, file download, CSV, Auth.js | They need a fixed URL and raw HTTP control |

### Rules every endpoint follows
1. **Validate** input with a Zod schema from `lib/validations/` before using it.
2. **Authorise** on the server with `lib/entitlements.ts` (`requireAdmin`,
   `requireSignedInUser`, `canWatchLesson`, …), never from client state.
3. **Rate-limit** anything that can be abused (`lib/rate-limit.ts`).
4. **Never leak:** errors are friendly messages; stack traces and secrets stay in server logs.
   Hidden or forbidden resources return 404, not 403, so their existence is not confirmed.
5. **Money** is integer paise/cents, and the price always comes from the DB, never from the request.
6. **Revalidate** the affected public pages (`updateTag` / `revalidatePath`) after a write.

## 2. Route Handlers (HTTP)

### POST `/api/webhooks/razorpay`
Called by Razorpay. The **only** place purchases are created or refunded.

| | |
|---|---|
| Auth | `x-razorpay-signature` = HMAC-SHA256(raw body, `RAZORPAY_WEBHOOK_SECRET`) |
| Events handled | `order.paid`, `payment.captured` → fulfil · `refund.processed` → full refund |
| Body limit | 1 MB |
| Rate limit | 600 / IP / 15 min |

Processing order: rate-limit → size → **verify signature on raw bytes** → parse with Zod → act idempotently.

| Response | When |
|---|---|
| `200 {"status":"fulfilled"}` | First successful delivery (receipt email sent in `after()`) |
| `200 {"status":"already-fulfilled"}` | Retry or duplicate event, nothing changed |
| `200 {"status":"amount-mismatch" \| "unknown-order"}` | Signed but not ours to grant; logged, no retry |
| `200 {"status":"ignored"}` | Event we don't act on |
| `400` | Invalid JSON or unexpected payload |
| `401` | Bad signature |
| `413` / `429` | Too large / rate-limited |
| `500 {"error":"Temporary failure"}` | DB error, so Razorpay retries |

Example payload (trimmed):
```json
{
  "event": "order.paid",
  "payload": {
    "payment": { "entity": { "id": "pay_123", "order_id": "order_456", "amount": 20000, "currency": "INR", "status": "captured" } }
  }
}
```

### POST `/api/webhooks/cal`
Called by Cal.com for paid-session bookings.

| | |
|---|---|
| Auth | `x-cal-signature-256` = HMAC-SHA256(raw body, `CAL_WEBHOOK_SECRET`) |
| Events | `BOOKING_CREATED`, `BOOKING_RESCHEDULED`, `BOOKING_CANCELLED` |
| Decision | `decideCalBooking()` in `lib/entitlements.ts` |

| Response `status` | Meaning |
|---|---|
| `claimed` | Booking linked to a paid, unscheduled session |
| `already-claimed-by-this-booking` | Retry of the same booking, nothing changed |
| `cancelled-unpaid` | No matching payment: booking cancelled through the Cal.com API |
| `unpaid-not-cancelled` | Same, but `CAL_API_KEY` missing; logged for the admin |
| `rescheduled` | Claim moved to the new booking |
| `released` | Cancellation: session back to "choose a time" |
| `ignored` | Not a paid-session event type |

Errors are the same as the Razorpay webhook (400 / 401 / 413 / 429 / 500).

### GET `/api/pdf-programs/{pdfProgramId}/download`
| | |
|---|---|
| Auth | Session; `canDownloadPdfProgram` (admin or buyer) |
| Success | `303` redirect to a 5-minute signed URL in the private bucket, `Cache-Control: private, no-store` |
| Failure | `404` for a bad id, a missing file or no access (never says which) |

*(Feature switched off for now.)*

### GET `/admin/students/export?search=&filter=`
| | |
|---|---|
| Auth | `requireAdmin()`; anyone else gets 404 |
| Query | `search` (text), `filter` — same Zod schemas as the students list |
| Success | `200 text/csv` — Name, Email, WhatsApp, Joined, Completed purchases. Streamed in batches; formula-injection safe |

### `/api/auth/*`
Auth.js v5 handler (sign-in callbacks, Google OAuth, session). Configured in
`lib/auth.ts`; do not call directly — use the actions below.

### GET `/share-image.png`
Generated default Open Graph image (1200×630) for pages without their own photo.

### Other generated routes
`/sitemap.xml`, `/robots.txt`, `/icon.svg`, `/favicon.ico`, `/apple-icon.png`.

## 3. Server Actions

All return a typed result object (e.g. `{ errorMessage }` / `{ status, … }`)
instead of throwing, so the form can show a message. Admin actions call
`requireAdmin()` first.

### Accounts — `lib/auth-actions.ts`, `lib/account-actions.ts`, `lib/password-reset-actions.ts`
| Action | Who | Input | Notes |
|---|---|---|---|
| `signInWithPassword` | Visitor | email, password, callbackUrl | Rate-limited per email and IP; same-site redirect only |
| `createAccountWithPassword` | Visitor | name, email, password | 5 / IP / hour; scrypt hash |
| `signInWithGoogle` | Visitor | callbackUrl | Hidden unless Google keys are set |
| `signOutUser` | Signed in | — | |
| `saveProfileAction` | Student | name, WhatsApp | |
| `changePasswordAction` | Student | current, new password | 5 / 15 min; sets `password_changed_at` (other sessions end) |
| `requestPasswordResetAction` | Visitor | email | Always the same reply (no account enumeration) |
| `resetPasswordAction` | Visitor | token, new password | One use, 30 min |

### Buying — `lib/checkout-actions.ts`
`startCheckoutAction({ productType: "course" | "pdf-program" | "session", productId })`

| Result | Meaning |
|---|---|
| `{ status: "ready", checkoutOrderId, razorpayKeyId, razorpayOrderId, amountInPaise, productTitle, buyer }` | Open the Razorpay popup |
| `{ status: "sign-in-required" }` | Send to sign-in |
| `{ status: "already-owned", href }` | Send to the content |
| `{ status: "unavailable", message }` | Not for sale, keys missing, or rate-limited (10 / 15 min) |

Price is read from the DB; a `CheckoutOrder(CREATED)` is stored. Access comes later, from the webhook.

### Student — `lib/progress-actions.ts`
| Action | Input | Notes |
|---|---|---|
| `setLessonCompletedAction` | lessonId, isCompleted | Only for lessons `canWatchLesson` allows |

### Admin — content and catalogue
| File | Actions |
|---|---|
| `lib/course-actions.ts` | `saveCourseAction`, `setCoursePublishedAction`, `moveCourseAction`, `deleteCourseAction` (blocked if bought), `saveLessonAction`, `moveLessonAction`, `deleteLessonAction` |
| `lib/session-type-actions.ts` | `saveSessionTypeAction`, `setSessionTypePublishedAction`, `moveSessionTypeAction`, `deleteSessionTypeAction` |
| `lib/event-actions.ts` | `saveEventAction`, `setEventPublishedAction`, `deleteEventAction` |
| `lib/blog-post-actions.ts` | `saveBlogPostAction`, `setBlogPostPublishedAction`, `deleteBlogPostAction` |
| `lib/pdf-program-actions.ts` | `createPdfUploadAction`, `savePdfProgramAction`, `setPdfProgramPublishedAction`, `movePdfProgramAction`, `deletePdfProgramAction` |
| `lib/content-actions.ts` | `saveContentBlockAction(key, value)` — value validated by that key's Zod schema |
| `lib/media-actions.ts` | `createMediaUploadAction({ kind: "image" \| "video", contentType, sizeInBytes })` → presigned PUT URL (5 min) + public URL. Images ≤ 10 MB, videos ≤ 60 MB |

Save actions return field errors keyed by field name so the form can show them
next to the right input.

## 4. Page routes (for reference)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/classes`, `/contact`, `/book`, `/yoga`, `/mat-pilates`, `/sound-healing`, `/workshops-and-retreats`, `/courses`, `/courses/page/[n]`, `/courses/[slug]`, `/blog`, `/blog/page/[n]`, `/blog/[slug]`, `/privacy-policy`, `/terms`, `/refund-policy` |
| Auth | `/sign-in`, `/create-account`, `/forgot-password`, `/reset-password` |
| Student | `/my-practice`, `/my-practice/account`, `/my-practice/courses/[slug]/[lessonId]`, `/my-practice/orders/[orderId]`, `/my-practice/sessions/[sessionBookingId]` |
| Admin | `/admin`, `/admin/courses[/new\|/[id]]`, `/admin/courses/[id]/lessons[/new\|/[id]]`, `/admin/sessions…`, `/admin/schedule…`, `/admin/blog…`, `/admin/content/{hero,services,about,approach,free-practice,timetable,workshops,testimonials,faq,contact}`, `/admin/service-pages…`, `/admin/legal…`, `/admin/students[/[id]]`, `/admin/sales` |
| Switched off | `/pdf-programs…`, `/studio-essentials`, `/admin/pdf-programs…`, `/admin/studio-essentials` |

## 5. Planned
- `POST /api/webhooks/stripe` — same pattern as Razorpay (signature, idempotent, one transaction).
- Bunny upload action for lesson videos (create video → TUS upload URL).
