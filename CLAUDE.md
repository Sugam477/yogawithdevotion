# CLAUDE.md — YogaWithDevotion

> Read this before writing any code in this repo. It is the single source of truth.
> Detail lives in `/docs`. If this file and anything else disagree, **this file wins**.

---

## 1. What this project is

A yoga and sound-healing platform for **[Instructor Name]**, serving students in India and abroad.

Two sides to the business:

- **On demand** — video courses bought once and kept for life, plus PDF programs
- **Live** — online group classes, 1:1 sessions, sound healing, workshops

Three user roles: **visitor** (not logged in), **student** (bought something), **admin** (the teacher).

Revenue: course sales, PDF sales, live session bookings, affiliate product links.

---

## 2. Stack — these are decided, do not change them

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | One app. Frontend and backend together. |
| Styling | **Tailwind CSS** | Tokens only — see `docs/DESIGN_SYSTEM.md` |
| Database | **PostgreSQL + Prisma** | Hosted on Neon |
| Auth | **Auth.js v5 (NextAuth)** | Credentials + Google. Role stored in DB. |
| Video | **Bunny Stream** | Token-signed URLs for paid lessons |
| Email | **Resend** | Transactional only |
| Payments | **Razorpay** (India) + **Stripe** (international) | |
| Booking | **Cal.com** embed | 1:1, sound healing, consults |
| File storage | **Cloudflare R2** | PDFs, images |
| Hosting | **Vercel** | |

**There is no separate Express/Node server.** Route Handlers and Server Actions are the backend. Do not add one.

---

## 3. Standing principles

These apply to **every** decision — a library choice, a query, a component, a
variable name. When something here conflicts with "ship it faster", these win.

### Scalable by default
Write it so it still works at 10,000 students. Not by over-engineering, but by
not building in the obvious ceilings: paginate every list, index every foreign
key, never write an N+1 query, keep the server stateless so it can run on more
than one instance.

### System design checklist — apply to every feature
- **Database:** pooled connections (Neon pooler), indexes on every foreign key and filtered column, paginate every list, select only needed fields, no N+1.
- **Caching:** static/ISR for public pages, `revalidatePath`/`revalidateTag` on edits, never cache per-user data publicly.
- **Load:** stateless servers, heavy work (emails, video processing) off the request path, timeouts on every external call.
- **Abuse:** rate-limit sign-in, sign-up, password reset, checkout and webhooks.
- **Correctness:** webhooks idempotent, payments in DB transactions, unique constraints instead of "check then insert".
- **Security:** least privilege, Zod on every input, security headers, no stack traces or secrets in responses, log errors server-side.

### Light
Every kilobyte shipped to the browser is a cost paid by a student on mobile data
in a small town. Server Components by default, `next/image` always, and a real
reason before any client-side library is added.

### SEO is not a phase
Discovery is how this business grows. Every public page gets correct metadata,
real server-rendered HTML, and a canonical URL — written as the page is built,
never retrofitted.

### Good, not cheap
Pick the reliable, well-maintained, widely-used option. Saving $10/month on
something flaky costs far more in debugging and lost sales. Equally: do not
reach for an expensive enterprise tool when a solid free one does the job.
**Reliable first, cost second, novelty never.**

### Readable by a human
Code is read far more often than written, including by the next person and by
you in six months. Full words. Descriptive names. If a name needs a comment to
explain what it holds, rename it.

### Boring technology
Prefer what is proven, documented and widely used over what is new and clever.
This project should still build in three years.

---

## 4. The ten rules

1. **Server Components by default.** Add `"use client"` only when you need state, effects, browser APIs or event handlers. Push it as far down the tree as possible.
2. **Never trust the client for authorisation.** Role and entitlement checks happen server-side, on every request, before data is returned.
3. **No hardcoded colours.** Ever. Use the tokens in `docs/DESIGN_SYSTEM.md`. A raw hex in a component is a bug.
4. **Every page works in light and dark mode.** Build both at the same time, not dark "later".
5. **No `useEffect` + `fetch` for initial data.** Fetch in a Server Component. See `docs/NEXTJS_FOR_MERN.md`.
6. **All money is integers, in the smallest unit** (paise, cents). Never floats.
7. **Prices and content come from the database**, not from code. The admin must be able to change them without a deploy.
8. **Validate every input with Zod** at the server boundary — Route Handlers and Server Actions both.
9. **No secrets in client code.** Anything prefixed `NEXT_PUBLIC_` is public. Everything else stays server-side.
10. **Mobile first.** Most visitors arrive on a phone from Instagram. Build the small screen first.

---

## 5. Security rules that must not be broken

These protect the paid content, which is the product.

- **Entitlement is checked per lesson, per request.** The rule: `isAdmin || lesson.isPreview || userOwnsCourse(lesson.courseId)`.
- **Never return a video URL to a user who failed that check** — not in props, not in JSON, not in the HTML.
- **Video URLs are short-lived and signed** (minutes, not hours). Generate them server-side, at request time.
- **Purchases are created by the payment webhook**, never by the browser redirect. A user landing on `/success` proves nothing.
- **Verify the webhook signature** before trusting any payment payload.
- **Role is read from the database** on each request. Never from a cookie, JWT claim, or client state.
- **Admin routes check role server-side**, not just in middleware. Middleware is for redirects, not security.

---

## 6. Folder structure

```
app/
  (marketing)/      public pages — static/ISR, SEO lives here
  (student)/        requires a session
  (admin)/          requires role === 'admin'
  api/
    auth/           Auth.js route handler
    webhooks/       razorpay, stripe, cal
  layout.tsx        root layout: fonts, theme script, global metadata
components/
  ui/               primitives: BrandMark, Button, ActionButton, Card, CardRow, Carousel, Container, Eyebrow, SectionHeading, ThemeToggle,
                    TextField, PasswordField, TextAreaField, SelectField, EmphasisText, ErrorState
  marketing/        hero, course cards, pricing
  student/          player, progress, dashboard
  admin/            shell, ListEditor, content editor forms (admin/content/), sessions/
lib/
  auth.ts           Auth.js config (providers, DB callbacks)
  auth.config.ts    the DB-free part, shared with proxy.ts
  auth-actions.ts   sign-in / create-account / sign-out Server Actions
  env.ts            Zod-validated environment variables
  password.ts       scrypt hashing (Node built-in)
  db.ts             Prisma client singleton
  entitlements.ts   ← all access checks live here, nowhere else
  queries/          all Prisma reads, one file per model
  content/          blocks.ts (editable-content registry), defaults.ts, navigation.ts
  video.ts          Bunny signing
  validations/      Zod schemas
  fonts.ts          next/font definitions
  theme.ts          theme type, storage key, pre-paint script
  class-names.ts    joinClassNames helper
  booking.ts        Cal.com booking URLs and the "Book a session" link
  cal.ts            Cal.com webhook signature and booking cancellation (server-only)
  storage.ts        R2 presigned uploads (SeaweedFS locally)
  money.ts          price parsing and formatting — paise/cents only
  features.ts       switches for built-but-hidden features (PDF programs, studio essentials)
prisma/
  schema.prisma
  migrations/
generated/          Prisma client — generated, not committed
proxy.ts            redirects signed-out visitors (Next 16's name for middleware)
compose.yaml        local Postgres for development
docs/
```

**`lib/entitlements.ts` is the only place access logic may live.** If an access check appears anywhere else, it is a bug.

Component rules (detail in `docs/CONVENTIONS.md` §14): one component per file,
named exports, file name = component name. Before writing markup, check
`components/ui/` — if a pattern appears twice, it becomes a component.

---

## 7. Naming

| Thing | Convention | Example |
|---|---|---|
| Components | PascalCase | `CourseCard.tsx` |
| Functions, variables | camelCase | `getUserCourses` |
| DB tables/columns | snake_case | `lesson_progress` |
| Prisma models | PascalCase singular | `model Lesson` |
| Routes | kebab-case | `/pdf-programs` |
| Env vars | SCREAMING_SNAKE | `BUNNY_API_KEY` |
| Booleans | `is`/`has` prefix | `isPreview`, `hasPurchased` |

---

## 8. Before you write code

- Check `PROJECT_STATUS.md` and `docs/ROADMAP.md` — is this phase actually current?
- Check `docs/DESIGN_SYSTEM.md` — does a token or component already exist?
- Check `lib/entitlements.ts` — does the access helper already exist?

## 9. Before you commit

- [ ] `npm run build` passes
- [ ] No TypeScript errors, no `any`
- [ ] Tested in light **and** dark mode
- [ ] Tested at 390px width
- [ ] No hardcoded colours, strings-as-prices, or secrets
- [ ] New access checks live in `lib/entitlements.ts`

---

## 10. Never do these

- Add a separate Express/Nest backend
- Put course videos on R2/S3 and stream them yourself
- Store money as a float or a string
- Mark something complete in `ROADMAP.md` that is not working and verified locally (Phase 6: in production)
- Use `any` to silence TypeScript
- Hardcode `[Instructor Name]`, prices, or dates that the admin should control

---

## 11. More detail

| Topic | File |
|---|---|
| Colours, typography, dark mode | `docs/DESIGN_SYSTEM.md` |
| Code conventions, data access, errors | `docs/CONVENTIONS.md` |
| Current status, what's left | `PROJECT_STATUS.md` (update when work finishes) |
| Product requirements | `docs/PRD.md` |
| System design, flows, decisions | `docs/SYSTEM_DESIGN.md` |
| Tables, indexes, state machines | `docs/DATABASE_DESIGN.md` (update with every migration) |
| Webhooks, routes, Server Actions | `docs/API_DESIGN.md` |
| Phases and progress | `docs/ROADMAP.md` |
| Next.js concepts (for MERN devs) | `docs/NEXTJS_FOR_MERN.md` |
| Hosting, services, costs | `ARCHITECTURE_PLAN.md` |
