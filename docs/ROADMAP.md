# Roadmap — YogaWithDevotion

**Update this file as work completes.** It is how anyone picking up the project
knows where things stand.

**Build locally first, deploy last.** Phases 1–5 are built and checked on
`localhost`. Nothing goes to production until Phase 6.

**Rule: only tick a box when it works locally and is verified.** Not just
"written". Verified means: `npm run build` passes, it works in the browser,
checked in light and dark mode, and at 390px width.

**Status:** Phases 1–5 built; live checks and launch tasks left (see Progress table and [../PROJECT_STATUS.md](../PROJECT_STATUS.md))
**Last updated:** 2026-12-15

---

## Phase 0 — Decisions still open

These block or reshape later phases. Settle them first.

- [x] **Admin panel: hand-built** (decided 2026-10-22). Payload would duplicate the Prisma models and Auth.js login already built in Phase 1.
- [ ] **Hosting: Vercel ($20/mo) or Lightsail ($7/mo + setup)?** *(needed only by Phase 6)*
- [ ] Instructor name, bio, credentials, photos
- [ ] The first 3 course titles, their lesson lists, and prices
- [ ] Refund policy (needed for FAQ and terms before payments go live)
- [ ] WhatsApp business number and contact email
- [ ] Domain name, registered *(needed only by Phase 6)*
- [ ] Do international payments launch in Phase 4, or later?

---

## Phase 1 — Foundation

*Goal: an empty app running locally with working auth and roles.*

- [x] `create-next-app` — App Router, TypeScript, Tailwind
- [x] Add `CLAUDE.md`, `.cursorrules`, `/docs` to the repo
- [x] Git repo pushed to GitHub (private)
- [x] Design tokens in `globals.css`, theme via inline script (no `next-themes` — see `CONVENTIONS.md` §11)
- [x] Fonts via `next/font` (Instrument Serif + Figtree)
- [x] Local Postgres via `compose.yaml` (`npm run db:up`), `DATABASE_URL` in `.env.local`
- [x] `.env.example` listing every variable, no real values
- [x] Prisma schema: `User`, `Course`, `Lesson`, `Purchase`, `LessonProgress`, `ContentBlock`
- [x] First migration run (`prisma/migrations/…_init`)
- [x] Auth.js v5 — credentials sign-up / sign-in / sign-out, `role` on the user, read from the DB per request
- [ ] Auth.js v5 — Google sign-in *(code is in; needs `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` to test)*
- [x] `lib/entitlements.ts` with `getCurrentUser`, `requireAdmin`, `ownsCourse`, `canWatchLesson` *(`canWatchLesson` gets its real test in Phase 5, once lessons exist)*
- [x] `proxy.ts` (Next 16's name for middleware) redirecting signed-out visitors from `/my-practice` and `/admin`
- [x] `lib/env.ts` validating env vars with Zod — a bad value fails `dev` and `build`
- [x] Rate limiting on sign-in (10 per email, 30 per IP / 15 min) and sign-up (5 per IP / hour), shared in Postgres — `lib/rate-limit.ts`. Verified by scripted attempts against `npm start`.
- [x] Light/dark toggle working end to end

**Done when:** on `localhost`, you can sign up, sign in, and an admin sees `/admin` while a student is redirected away.

---

## Phase 2 — Public site

*Goal: the marketing site, reading real data, indexable.*

*The public service site can go live on its own before courses exist — courses,
student area and payments (Phases 4+) are added later without reworking it.*

- [ ] `components/ui`: Button, Input, Card, Badge, Dialog, Tabs *(Button, Card, TextField/TextAreaField/SelectField done; Badge, Dialog, Tabs when first needed)*
- [x] Shared layout: header (with theme toggle), footer, mobile nav
- [x] Landing page — hero with video background, then (her structure, agreed 2026-10-22):
      services (Yoga, Mat Pilates, Sound healing, Workshops & retreats) → about her →
      approach → workshops & retreats → testimonials (genuine only) → FAQ → contact (WhatsApp first)
- [x] Menu: About me · Yoga · Mat Pilates · Sound healing · Workshops & retreats · Contact + "Book a session"
- [ ] Her real content: hero video + poster, portrait, bio, qualifications, testimonials, WhatsApp/email/Instagram/YouTube
- [ ] Course library — grid, filters, cards from the database *(built: `/courses`, paginated; filters wait until there are enough courses to need them)*
- [ ] Course detail — curriculum with preview/locked states, purchase card *(built: `/courses/[slug]`; never loads videoId; "Enquire to join" until Phase 4)*
- [ ] PDF programs + studio essentials (with affiliate disclosure) *(PDF programs built: `/pdf-programs` + detail pages with Product JSON-LD, "Enquire to buy" until Phase 4. Studio essentials built: `/admin/studio-essentials` → `/studio-essentials`, disclosure above links, `rel="sponsored"`)*
- [x] Sign in / create account screens
- [x] `ContentBlock` powering all home page copy and contact details (`lib/content/blocks.ts`)
- [x] Service pages — `/yoga`, `/mat-pilates`, `/sound-healing`, `/workshops-and-retreats`, each a content block edited at Admin → Service pages (Google title and description, lists, questions); Service + FAQPage JSON-LD, in the sitemap, linked from the menu and the service cards *(starter text says 6 years of teaching; her certification and class length still to add)*
- [ ] `generateMetadata` on every public page *(home page done; repeat for each new public page)*
- [x] `sitemap.ts`, `robots.ts`
- [ ] **UI polish** (before launch):
  - [x] Booking calendar look — Cal.com embed (`BookingCalendar`) takes its background, border and brand colours from the tokens; checked in light, dark, and dark OS with light chosen
  - [x] Branded emails — one layout for all (`lib/email-template.ts`): wordmark, heading, detail rows, button; receipt and password reset use it
  - [x] Logo and favicon — meditating-figure mark in a saffron circle (`lib/brand-mark.ts`, `components/ui/BrandMark.tsx`; favicons in `app/`; source artwork in `assets/brand/`)
  - [ ] Every page checked at 390px and in dark mode in a real browser
  - [x] Default share image (WhatsApp/Instagram preview) — `/share-image.png`, used by every page without its own photo
  - [ ] Course library filters — once there are enough courses to need them
  - [ ] Currency switch on prices (₹ for India, $ abroad) — with international payments
  - [ ] Paid 1:1 sessions — booking + payment in one flow *(decided: our own Razorpay checkout, then Cal.com. Built: Admin → Sessions (price, length, linked hidden Cal.com event) → home page "Pay and choose a time" → Razorpay webhook creates a `SessionBooking` with the purchase → `/my-practice/sessions/[id]` embeds that event with the booking id in its metadata → `/api/webhooks/cal` lets the booking claim the paid session once (`decideCalBooking` in `lib/entitlements.ts`), cancels unpaid ones via the Cal.com API, follows reschedules and frees the session on cancellation. Tested with signed payloads locally; tick after a real test-mode payment and Cal.com booking in the browser)*
  - [x] Google "G" logo on the Continue with Google button
- [ ] JSON-LD on course pages *(built: Course with offers + CourseInstance; tick after Google Rich Results Test in Phase 6)*
- [x] `loading.tsx` and `error.tsx` per route group, plus `not-found.tsx`
- [x] Checked at 390px and in both themes *(every page built so far)*

**Done when:** the full public site works locally on real database data, and a Lighthouse run against `npm run build && npm start` scores well.

---

## Phase 3 — Admin panel

*Build this before the student area. The client can start loading real content
while you build the rest — and real content exposes design problems that
placeholder text hides.*

- [x] Admin shell — sidebar, role-guarded layout
- [x] Courses: list (paginated), create, edit, publish/unpublish, reorder, delete (blocked once bought)
- [x] Lessons: create, edit, reorder, mark as free preview, delete
- [ ] **Video upload to Bunny** with progress and replace
- [x] Pricing editor (INR + USD, compare-at price) — stored as paise/cents via `lib/money.ts`
- [ ] PDF upload to R2 and product management *(built: `/admin/pdf-programs`, private bucket, signed admin downloads; tick after a browser check)*
- [x] Content blocks editor — hero, services, about, approach, workshops, testimonials, FAQ, contact details
- [ ] Admin sales page *(built: `/admin/sales` — month and all-time totals, every purchase)*
- [ ] Workshops and live class schedule *(built: dated events at `/admin/schedule` → "Upcoming"; weekly classes at `/admin/content/timetable` → "Weekly classes"; tick after a browser check)*
- [ ] Students list with purchase history *(built: `/admin/students` with search + `/admin/students/[id]`; tick after a browser check)*
- [ ] Public pages update after every edit *(content blocks done via `updateTag`; repeat for courses, lessons, pricing)*

**Done when:** locally, a complete course can be added with video and appears on the public pages without touching code.

---

## Phase 4 — Payments

*Use test-mode keys only. Webhooks reach `localhost` through the Stripe CLI
(`stripe listen`) and a tunnel (ngrok / cloudflared) for Razorpay.*

- [ ] Razorpay checkout (India) *(built: `BuyButton` → `startCheckoutAction` → Razorpay order at the DB price; INR only for now. Tick after a real test-mode payment in the browser via a tunnel)*
- [ ] Stripe checkout (international)
- [ ] `/api/webhooks/razorpay` — signature verified, idempotent *(built and tested with signed payloads: forged → 401, wrong amount → no access, replay → no duplicate)*
- [ ] `/api/webhooks/stripe` — signature verified, idempotent
- [ ] Purchase written by webhook only *(built: `fulfilCheckoutOrder`, one transaction; courses and PDF programs)*
- [ ] Refunds via webhook *(built: `refund.processed` → `recordFullRefund`; a full refund marks the purchase REFUNDED (access ends) and a paid session REFUNDED (its Cal.com booking is cancelled); a partial refund changes nothing; idempotent. Subscribe the Razorpay webhook to `refund.processed`. Tested with signed payloads; tick after a real test-mode refund)*
- [ ] Receipt email via Resend *(built: sent once from the webhook via `after()`; logged instead until `RESEND_API_KEY` is set)*
- [ ] Order confirmation page *(built: `/my-practice/orders/[id]`, waits for the webhook)*
- [ ] Currency switch (INR/USD) on pricing
- [ ] Coupon codes *(optional — cut if time is short)*
- [ ] Tested with real test-mode payments end to end

**Done when:** locally, a successful test payment grants access, and a failed payment grants nothing.

---

## Phase 5 — Student area

- [ ] Dashboard — continue watching, my courses with progress *(built: `/my-practice`; tested with a seeded purchase)*
- [ ] Lesson player with playlist (completed / playing / locked) *(built: `/my-practice/courses/[slug]/[lessonId]`; shows "video coming soon" until Bunny is set up)*
- [ ] **Signed Bunny URLs, generated per request after the entitlement check** *(code in `lib/video.ts`, 10-min embed tokens; verify with a real Bunny library)*
- [ ] Progress tracking and resume *(built: last-opened lesson → "Continue where you left off"; in-video position waits for Bunny)*
- [ ] Mark lesson complete *(built; only for lessons the student may watch)*
- [ ] Downloads (purchased PDFs) *(built: My practice → My PDF programs; `canDownloadPdfProgram` allows buyers)*
- [ ] Account page — change password, purchase history *(built: `/my-practice/account` — name, WhatsApp, change password (rate-limited); purchase history waits for Phase 4)*
- [ ] Password reset via Resend *(built: `/forgot-password` → one-time 30-min link → `/reset-password`; hashed tokens, rate-limited, no account enumeration. Locally the email prints in the `npm run dev` terminal; needs `RESEND_API_KEY` + `EMAIL_FROM` to really send)*

**Done when:** locally, a buyer can watch everything they bought, and nothing they didn't.
At this point the whole app is complete on your machine.

---

## Phase 6 — Deploy & launch

*The first time anything goes to production.*

**Deploy**
- [ ] Production database (Neon), migrations run
- [ ] Deployed to Vercel, env vars set there (never committed)
- [ ] Custom domain, HTTPS
- [ ] Live Razorpay / Stripe keys, webhooks pointed at the production URL
- [ ] Resend domain verified, Bunny + R2 production settings
- [ ] Repeat the Phase 4 and 5 checks against production

**Launch**
- [ ] Cal.com embedded for 1:1 and sound healing *(paid sessions need `CAL_WEBHOOK_SECRET` + `CAL_API_KEY` in Vercel, a Cal.com webhook to `/api/webhooks/cal` for booking created/rescheduled/cancelled, and each paid event type hidden in Cal.com)*
- [ ] Real photography replacing every placeholder
- [ ] Real copy replacing every `[bracket]`
- [ ] Analytics (Vercel Analytics or Plausible)
- [ ] Privacy policy and terms *(built: `/privacy-policy`, `/terms`, `/refund-policy`, editable in Admin → Legal pages; starter drafts with [brackets] — she must fill in and review)*
- [ ] Error monitoring (Sentry free tier)
- [ ] Lighthouse: 90+ performance, 100 accessibility on public pages
- [ ] **Security pass** — try to reach a paid lesson while logged out, as a
      non-buyer, and by guessing URLs. All three must fail.
- [ ] Database backups verified
- [ ] Test on real iOS and Android devices

**Done when:** deployed, a stranger can find the site on Google, buy a course and watch it.

---

## Later — not now

- Local products store (physical goods, shipping, inventory)
- Multi-language
- Mobile app
- Live streaming inside the platform
- Student community or comments
- Subscription tier alongside one-off purchases
- Affiliate program for students

---

## Progress

| Phase | Status | Notes |
|---|---|---|
| 0 — Decisions | 🟡 In progress | Admin: hand-built. Hosting: Vercel. Domain, refund policy, Stripe timing still open |
| 1 — Foundation | 🟡 In progress | All done except Google sign-in (needs OAuth keys) |
| 2 — Public site | 🟡 In progress | All pages built; waiting on her photos/video/copy. PDF programs + studio essentials switched off (`lib/features.ts`) |
| 3 — Admin | 🟡 In progress | Everything built except Bunny video upload |
| 4 — Payments | 🟡 In progress | Razorpay checkout, webhook, refunds built and tested with signed payloads; needs a real test-mode payment. Stripe not started |
| 5 — Student area | 🟡 In progress | Built; lesson video waits for Bunny keys, emails for Resend |
| 6 — Deploy & launch | 🟡 In progress | Test deploy on Vercel (yogawithdevotion.vercel.app); launch tasks not started |

Legend: ⬜ not started · 🟡 in progress · ✅ done (verified locally; Phase 6 = verified in production)
