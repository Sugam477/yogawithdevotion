# Roadmap — YogaWithDevotion

**Update this file as work completes.** It is how anyone picking up the project
knows where things stand.

**Rule: only tick a box when it is deployed and working.** Not "written", not
"works locally". Deployed and working.

**Status:** Phase 0 — not started
**Last updated:** [date]

---

## Phase 0 — Decisions still open

These block or reshape later phases. Settle them first.

- [ ] **Admin panel: Payload CMS or hand-built?** (±2–3 weeks) — see `ARCHITECTURE_PLAN.md` §4
- [ ] **Hosting: Vercel ($20/mo) or Lightsail ($7/mo + setup)?**
- [ ] Instructor name, bio, credentials, photos
- [ ] The first 3 course titles, their lesson lists, and prices
- [ ] Refund policy (needed for FAQ and terms before payments go live)
- [ ] WhatsApp business number and contact email
- [ ] Domain name, registered
- [ ] Do international payments launch in Phase 4, or later?

---

## Phase 1 — Foundation

*Goal: an empty but deployed app with working auth and roles.*

- [ ] `create-next-app` — App Router, TypeScript, Tailwind
- [ ] Add `CLAUDE.md`, `.cursorrules`, `/docs` to the repo
- [ ] Design tokens in `globals.css`, `next-themes` wired up
- [ ] Fonts via `next/font` (Instrument Serif + Figtree)
- [ ] Neon project, `DATABASE_URL` set
- [ ] Prisma schema: `User`, `Course`, `Lesson`, `Purchase`, `LessonProgress`, `ContentBlock`
- [ ] First migration run
- [ ] Auth.js v5 — credentials + Google, `role` on the user
- [ ] `lib/entitlements.ts` with `getCurrentUser`, `requireAdmin`, `ownsCourse`, `canWatchLesson`
- [ ] Middleware redirecting `(student)` and `(admin)`
- [ ] `lib/env.ts` validating env vars with Zod
- [ ] Deployed to Vercel, custom domain, HTTPS
- [ ] Light/dark toggle working end to end

**Done when:** you can sign up, sign in, and an admin sees `/admin` while a student is redirected away.

---

## Phase 2 — Public site

*Goal: the marketing site, reading real data, indexable.*

- [ ] `components/ui`: Button, Input, Card, Badge, Dialog, Tabs
- [ ] Shared layout: header (with theme toggle), footer, mobile nav
- [ ] Landing page — hero with video background, all sections from the mockup
- [ ] Course library — grid, filters, cards from the database
- [ ] Course detail — curriculum with preview/locked states, purchase card
- [ ] PDF programs + studio essentials (with affiliate disclosure)
- [ ] Sign in / create account screens
- [ ] `ContentBlock` powering editable hero and FAQ copy
- [ ] `generateMetadata` on every public page
- [ ] `sitemap.ts`, `robots.ts`, JSON-LD on course pages
- [ ] `loading.tsx` and `error.tsx` per route group
- [ ] Checked at 390px and in both themes

**Done when:** the full public site works on real data and scores well on Lighthouse.

---

## Phase 3 — Admin panel

*Build this before the student area. The client can start loading real content
while you build the rest — and real content exposes design problems that
placeholder text hides.*

- [ ] Admin shell — sidebar, role-guarded layout
- [ ] Courses: list, create, edit, publish/unpublish, reorder
- [ ] Lessons: create, edit, reorder, mark as free preview
- [ ] **Video upload to Bunny** with progress and replace
- [ ] Pricing editor (INR + USD, compare-at price)
- [ ] PDF upload to R2 and product management
- [ ] Content blocks editor — hero copy, FAQs, testimonials
- [ ] Workshops and live class schedule
- [ ] Students list with purchase history
- [ ] `revalidatePath` after every edit so public pages update

**Done when:** the teacher can add a complete course, with video, and see it live without a developer.

---

## Phase 4 — Payments

- [ ] Razorpay checkout (India)
- [ ] Stripe checkout (international)
- [ ] `/api/webhooks/razorpay` — signature verified, idempotent
- [ ] `/api/webhooks/stripe` — signature verified, idempotent
- [ ] Purchase written by webhook only
- [ ] Receipt email via Resend
- [ ] Order confirmation page
- [ ] Currency switch (INR/USD) on pricing
- [ ] Coupon codes *(optional — cut if time is short)*
- [ ] Tested with real test-mode payments end to end

**Done when:** a real payment grants real access, and a failed payment grants nothing.

---

## Phase 5 — Student area

- [ ] Dashboard — continue watching, my courses with progress
- [ ] Lesson player with playlist (completed / playing / locked)
- [ ] **Signed Bunny URLs, generated per request after the entitlement check**
- [ ] Progress tracking and resume
- [ ] Mark lesson complete
- [ ] Downloads (purchased PDFs)
- [ ] Account page — change password, purchase history
- [ ] Password reset via Resend

**Done when:** a buyer can watch everything they bought, and nothing they didn't.

---

## Phase 6 — Launch

- [ ] Cal.com embedded for 1:1 and sound healing
- [ ] Real photography replacing every placeholder
- [ ] Real copy replacing every `[bracket]`
- [ ] Analytics (Vercel Analytics or Plausible)
- [ ] Privacy policy and terms
- [ ] Error monitoring (Sentry free tier)
- [ ] Lighthouse: 90+ performance, 100 accessibility on public pages
- [ ] **Security pass** — try to reach a paid lesson while logged out, as a
      non-buyer, and by guessing URLs. All three must fail.
- [ ] Database backups verified
- [ ] Test on real iOS and Android devices

**Done when:** a stranger can find the site on Google, buy a course and watch it.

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
| 0 — Decisions | ⬜ Not started | |
| 1 — Foundation | ⬜ Not started | |
| 2 — Public site | ⬜ Not started | |
| 3 — Admin | ⬜ Not started | |
| 4 — Payments | ⬜ Not started | |
| 5 — Student area | ⬜ Not started | |
| 6 — Launch | ⬜ Not started | |

Legend: ⬜ not started · 🟡 in progress · ✅ done
