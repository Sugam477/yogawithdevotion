# Project Status — YogaWithDevotion

> **Start here if you are picking up this project.** This is the current state:
> what works, what is waiting, and what to do next. Update it whenever you
> finish something (newest entry at the top of the log).
>
> Detailed checklist per phase: [docs/ROADMAP.md](docs/ROADMAP.md).
> Rules for writing code: [CLAUDE.md](CLAUDE.md).

**Last updated:** 2026-12-16
**Live (test mode):** https://yogawithdevotion.vercel.app
**Repo:** `main` branch, deployed by Vercel on every push

---

## 1. Status at a glance

| Area | Status | Notes |
|---|---|---|
| Foundation (auth, roles, DB, env, rate limits) | ✅ Done | Google sign-in needs OAuth keys |
| Public site and SEO | ✅ Built | Waiting for the instructor's real photos, video and text |
| Admin panel | ✅ Built | Lesson video upload to Bunny not built |
| Payments (Razorpay, INR) | 🟡 Built | Needs one real test-mode payment and refund on the live site |
| Paid 1:1 sessions (Razorpay + Cal.com) | 🟡 Built | Needs Cal.com setup and one real booking |
| Student area | 🟡 Built | Lesson video needs Bunny keys |
| Emails (receipts, password reset) | 🟡 Built | Needs Resend key + verified domain |
| Stripe (USD) and currency switch | ⬜ Not started | |
| PDF programs, Studio essentials | ⏸ Switched off | `lib/features.ts` — set to `true` to bring back |
| Launch (domain, live keys, analytics, monitoring) | ⬜ Not started | |

Legend: ✅ done and verified · 🟡 built, waiting on an outside account or live test · ⏸ built but hidden · ⬜ not started

## 2. What is done

**Public site**
- Home page with hero video and 10 editable sections; service pages (yoga, mat Pilates, sound healing, workshops & retreats); about, classes, contact, book.
- Course library and detail pages (preview / locked lessons, Course structured data).
- Blog; legal pages (privacy, terms, refund policy — drafts).
- SEO: metadata and canonical URL on every page, sitemap, robots, share image, structured data.
- Light and dark theme, phone-first layout, brand logo and favicons.

**Accounts**
- Sign up / in / out with email and password; forgot / reset password; account page; changing the password signs out other devices.
- Rate limits on sign-in, sign-up, reset, change password, checkout, webhooks.

**Payments and sessions**
- Razorpay checkout for courses and paid sessions; access granted only by the verified webhook; idempotent; full refunds remove access.
- Paid 1:1 sessions: pay → choose a time in Cal.com → booking claimed; unpaid bookings cancelled automatically; reschedule and cancel handled.

**Student area** — dashboard with progress, lesson player and playlist, mark complete, order and session pages.

**Admin** — courses and lessons, prices, image/video uploads, all home page content, service pages, legal pages, blog, schedule and weekly timetable, session types, students (search, detail, CSV), sales.

**Quality** — 133 automated QA checks (`npm run qa:audit`) all passing; full student and admin flows tested in the browser on 2026-12-15.

## 3. What is left (next steps, in order)

### Needs the project owner (accounts and content)
1. **Cal.com:** set availability; create a hidden event per paid session (e.g. slug `discovery-call`); webhook to `/api/webhooks/cal` (created, rescheduled, cancelled).
2. **Admin → Sessions:** create and publish the ₹200 session linked to that event.
3. **Live test:** one real Razorpay test-card payment, booking and refund on the Vercel site.
4. **Bunny Stream:** create a library; add `BUNNY_LIBRARY_ID`, `BUNNY_API_KEY`, `BUNNY_TOKEN_KEY`.
5. **Resend:** verify the domain; add `RESEND_API_KEY`, `EMAIL_FROM`.
6. **Google sign-in:** add `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`.
7. **Content:** the instructor's photos, hero video, bio, credentials, testimonials, prices, legal text (fill in every `[bracket]`).

### Needs development
1. Bunny video upload in the lesson editor (today: paste the Bunny video ID).
2. Stripe checkout + webhook (USD) and the ₹ / $ currency switch.
3. Launch tasks: custom domain, live Razorpay keys, analytics, error monitoring (Sentry), Lighthouse pass, backups check, real iOS/Android test.
4. Optional: coupons, course filters (when there are enough courses).

## 4. How to pick this up

1. Read [CLAUDE.md](CLAUDE.md) (rules), then the docs below.
2. Run it locally: see [README.md](README.md) (`npm install`, `npm run db:up`, `npm run db:migrate`, `npm run dev`).
3. Before every commit: `npm run build`, `npm run lint`, test at 390px in light and dark.
4. Before a release: run the QA audit — [docs/TESTING_PLAN.md](docs/TESTING_PLAN.md).
5. Update this file and [docs/ROADMAP.md](docs/ROADMAP.md) when you finish something.

| Document | What it answers |
|---|---|
| [docs/PRD.md](docs/PRD.md) | What we are building and for whom |
| [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md) | How it fits together; flows, caching, security, decisions |
| [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) | Tables, relations, indexes, state machines |
| [docs/API_DESIGN.md](docs/API_DESIGN.md) | Webhooks, routes and Server Actions |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phase-by-phase checklist |
| [docs/testing/TEST_CASES.md](docs/testing/TEST_CASES.md) | Every test case |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), [docs/CONVENTIONS.md](docs/CONVENTIONS.md) | UI tokens; code conventions |

## 5. Known issues

- Unknown course/blog URLs show the 404 page with HTTP 200 + `noindex` (Next.js streaming behaviour; harmless for SEO).
- Lesson videos show "coming soon" until Bunny keys are set.
- A harmless `pg` deprecation warning appears in the dev terminal (comes from the Prisma adapter).

## 6. Log (newest first)

| Date | Change |
|---|---|
| 2026-12-16 | Payments, refunds and dashboards tested end to end (56 checks); fixed Save staying on after saving, "Continue" link after a refund, Cal.com 404 retry loop |
| 2026-12-15 | Added PRD, system, database and API design docs and this project status file |
| 2026-12-15 | Full student + admin browser test; fixed missing loading boundaries on My practice, Account and 22 admin pages |
| 2026-12-15 | Switched off PDF programs and Studio essentials (`lib/features.ts`) |
| 2026-12-15 | Razorpay refund webhook (`refund.processed`) |
| 2026-12-15 | Upgraded Next.js to 16.4.6 (security fixes) |
| 2026-12-15 | Brand logo, favicons, share image |
| 2026-11-15 | Theme defaults to light; hover-zoom on cards |
| 2026-11-03 | Blog |
| 2026-10-30 | QA round 2, automated audit, image framing, account menu |
| 2026-10-28 | Paid 1:1 sessions with Cal.com |
| 2026-10-26 | Razorpay checkout and webhook |
| 2026-10-23 | Events, PDF programs, rate limits, password reset |
| 2026-10-22 | Project started: Next.js, Prisma, Auth.js, design system, roadmap |
