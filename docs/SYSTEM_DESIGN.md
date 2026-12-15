# System Design — YogaWithDevotion

**Last updated:** 2026-12-15
**Related:** [PRD.md](PRD.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md) · [API_DESIGN.md](API_DESIGN.md) · [ARCHITECTURE_PLAN.md](ARCHITECTURE_PLAN.md) (why each service was chosen, and costs)

---

## 1. Architecture at a glance

One Next.js app does both the pages and the backend. There is no separate API
server. Everything else is a managed service.

```
                    ┌────────────────────────────── Vercel ──────────────────────────────┐
 Browser ──HTTPS──▶ │  proxy.ts (sign-in redirect only)                                   │
 (phone first)      │  Next.js 16 App Router                                              │
                    │   ├─ Server Components  (pages, read data directly)                 │
                    │   ├─ Server Actions     (forms, checkout, admin edits)              │
                    │   └─ Route Handlers     (webhooks, downloads, CSV, auth)            │
                    │        │                                                            │
                    │        ├─ lib/entitlements.ts  ← every access decision              │
                    │        └─ lib/queries/*        ← every database read/write          │
                    └────────┬──────────┬───────────┬──────────┬──────────┬──────────────┘
                             │          │           │          │          │
                       Neon Postgres  Bunny     Cloudflare   Resend    Razorpay / Cal.com
                       (Prisma,       Stream    R2           (email)   (payments / booking)
                        pooled)       (video)   (images,                 │
                                                 PDFs)                   └─ webhooks back to
                                                                            /api/webhooks/*
```

| Layer | Choice | Where in code |
|---|---|---|
| Framework | Next.js 16.4 App Router, React 19, TypeScript | `app/` |
| Styling | Tailwind 4 with design tokens | `app/globals.css`, [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |
| Database | PostgreSQL (Neon in production, Docker locally) via Prisma 7 + `@prisma/adapter-pg` | `prisma/schema.prisma`, `lib/db.ts` |
| Auth | Auth.js v5, JWT session cookie, role read from DB each request | `lib/auth.ts`, `lib/auth.config.ts` |
| Video | Bunny Stream, token-signed embed URLs (10 min) | `lib/video.ts` |
| Files | Cloudflare R2 (S3 API). Public bucket for images/videos, private bucket for PDFs. SeaweedFS locally | `lib/storage.ts` |
| Email | Resend (prints to terminal when unset) | `lib/email.ts`, `lib/email-template.ts` |
| Payments | Razorpay (INR). Stripe planned for USD | `lib/razorpay.ts`, `lib/checkout-actions.ts` |
| Booking | Cal.com embed + webhook | `lib/cal.ts`, `lib/booking.ts` |
| Hosting | Vercel. `vercel-build` runs `prisma migrate deploy` then `next build` | `package.json` |

## 2. Code layout

```
app/(marketing)/   public pages — cached, SEO
app/(student)/     /my-practice — needs a session
app/(admin)/       /admin — needs role ADMIN
app/api/           auth, webhooks, PDF download
components/ui      shared primitives (Button, Card, TextField…)
components/{marketing,student,admin}
lib/entitlements.ts  the ONLY place access is decided
lib/queries/       one file per model; all Prisma calls
lib/validations/   Zod schemas for every input
lib/*-actions.ts   Server Actions ("use server")
lib/content/       editable-content registry and defaults
lib/features.ts    switches for hidden features
```

Rules for adding code are in [../CLAUDE.md](../CLAUDE.md) and [CONVENTIONS.md](CONVENTIONS.md).

## 3. Request flows

### 3.1 Public page (e.g. `/courses/[slug]`)
1. Server Component calls `lib/queries/courses.ts`.
2. The query is wrapped in `"use cache"` with a cache tag; the page is
   prerendered (Partial Prerendering) and served from Vercel's cache.
3. An admin edit calls `updateTag(...)`, so the next visitor gets fresh data.
4. Per-user parts (e.g. "You own this") stream in inside `<Suspense>` and are
   never cached publicly.

### 3.2 Watching a paid lesson
1. `/my-practice/courses/[slug]/[lessonId]` (proxy redirects if signed out).
2. `canWatchLesson(lessonId)` in `lib/entitlements.ts`:
   `isAdmin || lesson.isPreview || ownsCourse(user, lesson.courseId)`.
3. Only if allowed: `lib/video.ts` signs a Bunny embed URL valid for 10 minutes.
4. If not allowed, no video ID or URL is ever sent to the browser.

### 3.3 Buying (Razorpay)
```
Student        Next.js (Server Action)            Razorpay            Webhook handler
  │ Buy ─────────▶ startCheckoutAction            │                    │
  │               • signed in? rate limit         │                    │
  │               • price read from DB            │                    │
  │               • create Razorpay order ───────▶│                    │
  │               • insert CheckoutOrder(CREATED) │                    │
  │ ◀── order id ─┘                               │                    │
  │ pays in Razorpay popup ──────────────────────▶│                    │
  │ redirected to /my-practice/orders/[id]        │── order.paid ─────▶│ verify HMAC signature
  │ (page polls until PAID)                       │                    │ fulfilCheckoutOrder() in ONE transaction:
  │                                               │                    │  order → PAID, Purchase COMPLETED,
  │                                               │                    │  SessionBooking (if a session)
  │                                               │                    │ after(): receipt email
```
The browser redirect proves nothing. Only the signed webhook grants access.
Retries are safe: `providerPaymentId` and `providerOrderId` are unique.

### 3.4 Refund
Razorpay `refund.processed` → `recordFullRefund()`. A **full** refund sets the
purchase to `REFUNDED` (access ends) and a paid session to `REFUNDED`; its
Cal.com booking is cancelled in `after()`. Partial refunds change nothing.

### 3.5 Paid session booking (Cal.com)
1. After payment, `/my-practice/sessions/[id]` embeds the hidden Cal.com event,
   passing the `SessionBooking` id in the booking metadata.
2. Cal.com `BOOKING_CREATED` → `/api/webhooks/cal` → `decideCalBooking()`:
   the booking may claim the session only if it was paid, unclaimed and the
   event matches. Otherwise the booking is cancelled through the Cal.com API.
3. `BOOKING_RESCHEDULED` moves the claim; `BOOKING_CANCELLED` frees the
   session so the student can pick again.

### 3.6 Uploads
1. Admin picks a file → `createMediaUploadAction` checks admin, type and size
   (images ≤ 10 MB, videos ≤ 60 MB).
2. Server returns a presigned PUT URL (5 min). The browser uploads straight to
   R2; the file never passes through our server.
3. PDFs go to the private bucket and are downloaded only through
   `/api/pdf-programs/[id]/download`, which checks entitlement and redirects to
   a 5-minute signed URL.

## 4. Caching

| What | How |
|---|---|
| Public pages | Cache Components (`"use cache"`, `cacheLife("max")`, `cacheTag`) + Partial Prerendering |
| After an admin edit | `updateTag` / `revalidatePath` in the Server Action |
| Per-user data | Never cached publicly; read inside `<Suspense>` |
| Current user | React `cache()` so one request reads it once |
| Every page segment | Has its own `loading.tsx` or `<Suspense>` (required by Cache Components for instant navigation) |

## 5. Scalability

- **Stateless servers.** Sessions are signed JWT cookies; rate-limit counters
  live in Postgres (`rate_limit_buckets`), so any number of instances agree.
- **Database.** Neon pooled connection for the app, direct URL for migrations.
  Every foreign key and filtered column is indexed. Every list is paginated.
  Queries select only the columns they need.
- **Heavy work off the request path.** Emails and Cal.com cancellations run in
  `after()`, after the response is sent.
- **Timeouts** on every external call (storage 10 s, Razorpay, Cal.com).
- **Video and files** are served by Bunny and R2, not by our server.

## 6. Security

| Threat | Defence |
|---|---|
| Someone watches paid video without paying | `canWatchLesson` per lesson per request; signed 10-min URLs; video ID never selected on public pages |
| Fake "payment succeeded" | Access only from the webhook, after HMAC-SHA256 signature check; amount compared with the stored order |
| Webhook replay or duplicate | Unique `provider_payment_id` / `provider_order_id` / `purchase_id`; fulfilment in one transaction |
| Role tampering | Role read from the DB on every request, never from the cookie. Admin pages, actions and routes all call `requireAdmin()` |
| Stolen session after password change | Sessions issued before `password_changed_at` are rejected |
| Password guessing, spam | Rate limits (table below); scrypt password hashing |
| Bad input | Zod on every Server Action and Route Handler |
| Leaking data in errors | Generic messages to the user; details logged server-side |
| Clickjacking, sniffing | Security headers in `next.config.ts` (`frame-ancestors 'none'`, etc.) |
| Secrets in the browser | Only `NEXT_PUBLIC_*` reaches the client; checked by the QA audit |
| CSV formula injection | Export prefixes `= + - @` cells |
| Password reset token leak | Only a SHA-256 hash is stored; one use; 30 minutes |

**Rate limits** (`lib/rate-limit.ts`):

| Action | Limit |
|---|---|
| Sign in | 10 per email and 30 per IP / 15 min |
| Create account | 5 per IP / hour |
| Forgot password | 3 per email and 10 per IP / hour |
| Reset password | 10 per IP / 15 min |
| Change password | 5 per user / 15 min |
| Checkout | 10 per user / 15 min |
| Webhooks | 600 per IP / 15 min |

## 7. Environments

| | Local | Production |
|---|---|---|
| App | `npm run dev` on :3000 | Vercel (`yogawithdevotion.vercel.app`) |
| Database | Docker Postgres (`compose.yaml`) | Neon |
| Storage | SeaweedFS in Docker (:8333) | Cloudflare R2 |
| Email | Printed in the terminal | Resend |
| Payments | Razorpay test keys; webhooks simulated or via a tunnel | Razorpay test keys now, live at launch |

All variables are listed in `.env.example` and validated at startup by
`lib/env.ts`. A feature whose keys are missing hides itself instead of failing
(e.g. no Razorpay key → "Enquire" instead of "Buy").

## 8. Feature switches

`lib/features.ts` turns built features off without deleting code. Currently
`pdfPrograms: false` and `studioEssentials: false`. When off, their routes
return 404 and they disappear from menus, the footer, the sitemap and the admin.

## 9. Testing and quality

- `npm run build`, `npm run lint`, `npm run typecheck` must pass before every commit.
- [testing/TEST_CASES.md](testing/TEST_CASES.md) lists every test case.
  `scripts/qa/audit.mjs` runs the automated ones (133 checks) against a seeded
  production build — see [TESTING_PLAN.md](TESTING_PLAN.md).
- Manual browser checks: 390px and desktop, light and dark.

## 10. Key design decisions

Each decision was made before building that part, and shaped what came after it.

| # | Decision | Alternatives considered | Why |
|---|---|---|---|
| 1 | One Next.js app, no separate Express API | React + Node API; Next.js + Node API | One deploy, no CORS, SEO built in; nothing needs a second service yet |
| 2 | PostgreSQL + Prisma | MongoDB | The core question "does this user own this course?" is a join; FKs, uniques and transactions protect money |
| 3 | Hand-built admin | Payload CMS | Payload would duplicate the Prisma models and the Auth.js login already built |
| 4 | Access only from the signed webhook | Trust the success redirect | A redirect can be faked; a signed webhook cannot |
| 5 | All access logic in `lib/entitlements.ts` | Checks spread across pages | One file to audit; a check anywhere else is treated as a bug |
| 6 | Bunny Stream for video | Self-host on S3/R2 | Transcoding, adaptive bitrate and signed URLs included; no egress bill |
| 7 | Pay first, then book in Cal.com | Cal.com's own paid events | Keeps payments in one place (Razorpay), with our receipts and refunds |
| 8 | Rate limits in Postgres | In-memory, Redis | Works across many server instances without another service |
| 9 | Admin-editable content blocks (key → JSON + Zod) | Hardcoded copy; full page builder | Instructor changes text without a deploy, without the complexity of a page builder |
| 10 | Money as integer paise/cents | Decimal / float | No rounding errors; matches payment provider APIs |
| 11 | Feature switches in `lib/features.ts` | Deleting or commenting out code | Built features can be hidden and brought back with one line |
| 12 | Build and verify locally, deploy last | Deploy early | Payments, entitlements and webhooks are tested with signed payloads before going live |

## 11. Known limitations

- Unknown course or blog slugs show the 404 page but return HTTP 200 (with
  `noindex`). This is how Next.js Cache Components streams; search engines
  are still told not to index them.
- Lesson videos need Bunny keys; until then the player shows a placeholder.
- Only INR payments; Stripe is not built.
