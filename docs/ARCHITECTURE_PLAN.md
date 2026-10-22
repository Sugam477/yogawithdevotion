# YogaWithDevotion — Architecture & Cost Plan

**Document type:** Technical plan (v1)
**Date:** October 21, 2026
**Supersedes:** the "Express.js backend" decision in `PROJECT_PLAN.md` — see §1.

---

## 1. The stack decision

**Recommendation: Next.js full-stack. One service, not two.**

The assumption in your question — "there will be two services, one for backend and one for frontend" — is the thing worth changing. With Next.js you don't need two. Route Handlers and Server Actions *are* your backend, running on Node. One repo, one deployment, one domain.

### The three options compared

| | **A. Next.js full-stack** | **B. React (Vite) + Node API** | **C. Next.js + separate Node API** |
|---|---|---|---|
| Services to deploy | **1** | 2 | 2 |
| SEO | **Native** — SSR/SSG/ISR built in | Poor. CSR means an empty HTML shell; needs prerendering bolted on | Good (frontend), but API adds nothing to SEO |
| CORS / auth plumbing | **None** — same origin | CORS config, token storage, refresh logic | CORS config, token forwarding |
| Hosting cost | **1× bill** | 2× bills | 2× bills |
| CI/CD pipelines | **1** | 2 | 2 |
| Secrets/env to manage | **1 set** | 2 sets | 2 sets |
| Local dev | One `npm run dev` | Two terminals, two ports | Two terminals, two ports |
| Time to first launch | **Fastest** | Slowest | Middle |

**Option B is the wrong choice for this project.** It's the cheapest-sounding and the most expensive in practice: a course site lives or dies on Google traffic, and a client-rendered React app starts that fight at a disadvantage. Fixing SEO later means adding SSR — which means rewriting into Next.js anyway.

**Option C is premature.** A separate API earns its cost when a second client app (mobile app, partner integration) needs the same backend, when a different team owns it, or when you have long-running jobs that shouldn't share a web server. None of that is true yet. You can extract an API later — moving a route handler into its own service is a contained job — but you can't easily un-split two services.

**Option A is right for you now,** and it's also the lowest-maintenance of the three for a solo or small team.

> **Note on the earlier Express decision:** that was made before courses, login and SEO entered scope. With Next.js, Express has no job left — API routes replace it entirely. Keeping Express would mean maintaining a second service for no benefit.

---

## 2. Database: Postgres, not MongoDB

The original plan said MongoDB. Worth revisiting, because the data model changed when courses arrived.

A course platform is **relational at its core**:

```
user ──< purchase >── course ──< lesson
  └──< lesson_progress >── lesson
```

The question your app asks on every single lesson request is *"does this user own this course?"* — a join. You'll also need: order history, per-lesson progress, coupon redemptions, refunds. These are exactly the constraints relational databases enforce for free (foreign keys, unique constraints, transactions).

**Recommendation: PostgreSQL + Prisma.**

- Prisma gives you typed queries end-to-end with TypeScript, which matters most in the entitlement code where a mistake means giving away paid content
- Migrations are versioned and reviewable
- **Neon** free tier: 1 GB storage, scale-to-zero. That is $0 until you have real traffic, then usage-based (~$0.106/CU-hour, $0.35/GB-month)

MongoDB would work. It's just doing extra work to avoid joins you actually want.

### Core tables

```
users             id, email, password_hash, name, role, whatsapp, created_at
courses           id, slug, title, description, price_inr, price_usd,
                  compare_at_price, thumbnail_url, status, sort_order
lessons           id, course_id, title, description, video_id, duration_s,
                  position, is_preview
purchases         id, user_id, course_id, amount, currency, provider,
                  provider_payment_id, status, created_at
lesson_progress   user_id, lesson_id, seconds_watched, completed_at
pdf_products      id, title, file_key, price_inr, price_usd
content_blocks    key, value_json          ← editable landing page content
live_classes      id, title, schedule, mode, join_url
workshops         id, title, starts_at, mode, price, registration_url
```

`is_preview` on a lesson is what makes the free-preview system work: it's a boolean, not a separate content type.

---

## 3. Role-based access

### Route structure (App Router)

```
app/
  (marketing)/          ← public, static/ISR — SEO lives here
    page.tsx                     /
    courses/page.tsx             /courses
    courses/[slug]/page.tsx      /courses/morning-mobility
    pdf-programs/page.tsx
    sign-in/page.tsx
  (student)/            ← requires session
    my-practice/page.tsx
    my-practice/[course]/[lesson]/page.tsx
  (admin)/              ← requires session AND role = 'admin'
    admin/courses/...
    admin/lessons/...
    admin/pricing/...
    admin/content/...
  api/
    webhooks/razorpay/route.ts
    webhooks/stripe/route.ts
```

### Three rules that matter

1. **Role lives in the database**, on the `users` row. Never in a cookie, never in client state, never in a JWT claim you don't re-verify.
2. **Middleware is for redirects, not security.** It keeps logged-out users off `/my-practice`. The actual authorisation check happens server-side in the page or route handler, every time.
3. **Entitlement is checked per lesson, per request.** "Is this user an admin, OR did they buy the course this lesson belongs to, OR is this lesson marked `is_preview`?" — one query, server-side, before any signed video URL is issued.

The admin and student UIs are different route groups in the same app. Same login form, same session, different layout and navigation depending on `user.role`.

---

## 4. What the admin can edit — and where to stop

You said "mostly things should be editable by the admin". That's the right instinct, but taken literally it becomes a page builder, and page builders are where small projects go to die. Draw the line by **how often something actually changes**:

| Changes often → **make it editable** | Changes rarely → **keep it in code** |
|---|---|
| Course titles, descriptions, thumbnails | Page layout and section order |
| Prices, compare-at prices, coupons | Fonts, colours, spacing |
| Lesson titles, order, which are free previews | Navigation structure |
| Video uploads and replacements | Footer structure |
| Workshop announcements and dates | Legal pages (edit via deploy) |
| Hero headline, subheadline, CTA text | Component design |
| Testimonials | Form fields |
| Live class schedule | SEO metadata templates |
| FAQ entries | |

The `content_blocks` table (`key → json`) handles the editable marketing copy. Hero headline becomes `content_blocks['home.hero']`. The page reads it at build/revalidate time. Admin edits it, you call `revalidatePath('/')`, and the static page regenerates — still fast, still SEO-friendly.

### Two ways to build the admin panel

**Option 1 — Payload CMS (recommended for speed).** Payload v3 runs *inside* your Next.js app, same deployment, no second service. You get an admin UI, role-based access control, media handling and content modelling without building any of it. It's open source and self-hosted, so $0 in licence cost. Downside: you're learning its conventions, and heavily custom admin screens fight the framework.

**Option 2 — hand-built admin CRUD.** Full control, matches the design mockups exactly, no new framework. Downside: every screen is work — tables, forms, validation, file upload, pagination. Realistically 2–3 weeks of the build.

**My read:** if the admin is one person (the teacher) doing straightforward content work, Payload saves you weeks. If the client wants the admin panel to look and feel like the rest of the site, hand-build it.

---

## 5. Video — this is your real cost, nothing else comes close

**Do not put course videos on S3 or in your own server.** No transcoding, no adaptive bitrate, no protection, and egress charges that will dwarf everything else on this list.

### Provider comparison

| | Storage | Delivery | Encoding | Verdict |
|---|---|---|---|---|
| **Bunny Stream** | from **$0.01/GB** | from **$0.005/GB** | **free** | **Cheapest by a wide margin** |
| Cloudflare Stream | $5 / 1,000 min stored | $1 / 1,000 min delivered | included | ~10× Bunny's delivery cost at this scale |
| Mux | per-minute stored | per-minute delivered | per-minute | Best developer experience, premium price |

### What that means in real money

Assume **10 courses × 12 lessons × 12 minutes ≈ 24 hours** of source video.

- Storage, all renditions: ~60 GB → **~$0.60/month**
- Delivery at 200 active students watching ~10 hours/month: ~2,000 GB → **~$10/month**

Ten dollars. Video is the one line that scales with success, and even then it scales gently.

### Protecting it

Bunny supports **token-authenticated URLs**. Your server checks entitlement, then signs a URL valid for a few minutes, tied to the viewer. A copied link dies almost immediately. Combine with:

- Preview lessons served as ordinary unsigned videos (they're meant to be shared)
- Paid lessons: signed, short-lived, never embedded in the HTML the crawler sees
- No download option; DRM is overkill at this stage and expensive

---

## 6. Third-party services

| Need | Recommendation | Cost at launch | Why |
|---|---|---|---|
| **Auth** | Auth.js v5 (NextAuth) | **$0** | Self-hosted, no MAU ceiling, credentials + Google, role from your own DB. No vendor to outgrow. |
| **Email** | Resend | **$0** (3,000/mo, 100/day) → $20/mo for 50,000 | Best developer experience, React Email templates, generous free tier. More than enough for signup + password reset + receipts at launch. |
| **Database** | Neon (Postgres) | **$0** free tier | Scale-to-zero, branching for staging |
| **Video** | Bunny Stream | **~$2–5/mo** | See §5 |
| **File storage** (PDFs, images) | Cloudflare R2 or Bunny Storage | **~$0–2/mo** | R2 has zero egress fees |
| **Payments (India)** | Razorpay | % per transaction only | UPI, cards, netbanking — essential for Indian students |
| **Payments (international)** | Stripe or PayPal | % per transaction only | Razorpay alone will lose you foreign sales |
| **Hosting** | Vercel Pro | **$20/mo** | See §7 |
| **Domain** | Any registrar | ~$12/year | |

### On auth specifically

**Clerk** is the tempting alternative — better DX, prebuilt UI. Free to 10,000 MAU, then it climbs. The real cost isn't the money, it's that your users' identities live in someone else's system, and role-based logic gets split between their dashboard and your database. For a platform where entitlement *is* the product, keep auth in your own Postgres.

### On email specifically

Start on Resend. Move to **AWS SES** ($0.10 per 1,000 emails) only if you're sending more than ~50,000/month — at that point the $20/month saved is worth the domain warm-up and deliverability work. Not before.

---

## 7. Hosting and DevOps

### An important correction

**Vercel's Hobby plan is for personal, non-commercial use only.** A client's commercial website doesn't qualify. Budget **Pro at $20/month** (includes $20 of usage credit, extra developer seats are $20 each; viewer seats are free, so the client can be added at no cost).

### The options, cheapest DevOps first

| | Monthly | DevOps effort | Good when |
|---|---|---|---|
| **Vercel Pro** | **$20** | **Almost none** — push to git, it deploys | You want to spend time building, not operating |
| Railway / Render | ~$5–20 | Low | Budget is genuinely tight |
| VPS (Hetzner/DO) + Coolify | ~$6–12 | **Real** — you own updates, backups, SSL, monitoring, uptime | You have time and enjoy ops |
| AWS (ECS/Amplify) | $30–80+ | **High** | The client mandates AWS, or you're at serious scale |

**Recommendation: Vercel Pro.** At this stage $20/month buys back hours you'd otherwise spend on nginx configs and certificate renewals — hours worth far more than $20. Next.js also runs best on it (ISR, image optimisation, edge caching work without configuration).

**On AWS specifically:** it is the *most* expensive option in total cost of ownership for a project this size, because the cost isn't the bill, it's your time. Revisit it when you have thousands of students or the client has an AWS mandate.

---

## 8. What it actually costs to run

### At launch (low traffic, first few students)

| Item | Monthly |
|---|---|
| Vercel Pro | $20 |
| Neon Postgres | $0 |
| Bunny Stream | ~$3 |
| Resend | $0 |
| Cloudflare R2 | ~$0 |
| Domain (amortised) | ~$1 |
| **Total** | **≈ $24/month** |

Plus payment gateway fees, which are a percentage of revenue — so they only exist when you're earning.

### At ~500 active students

| Item | Monthly |
|---|---|
| Vercel Pro | $20–40 |
| Neon | $10–20 |
| Bunny Stream | $30–60 |
| Resend | $20 |
| R2 | ~$2 |
| **Total** | **≈ $85–140/month** |

The headline: **this runs on roughly the price of a dinner until it's genuinely successful**, and the cost curve is driven by video delivery, which only rises when people are actually watching — which means they've already paid.

---

## 9. Build order

| Phase | Scope |
|---|---|
| **1. Foundation** | Next.js + TypeScript + Tailwind, Prisma schema, Neon, Auth.js with roles, deploy pipeline |
| **2. Public site** | Landing, courses, course detail, PDFs, contact — static/ISR, reading from the DB |
| **3. Admin** | Course and lesson CRUD, video upload to Bunny, pricing, content blocks |
| **4. Commerce** | Razorpay + Stripe, webhook → `purchases` row, receipt email |
| **5. Student area** | Dashboard, lesson player, signed URLs, progress tracking |
| **6. Polish** | SEO metadata, sitemap, structured data, analytics, performance pass |

Build phase 3 before phase 5. The moment the admin panel works, the client can start loading real content while you build the rest — and real content surfaces design problems that placeholder text hides.

---

## 10. Decisions still open

- **Payload CMS vs hand-built admin** (§4) — affects roughly 2–3 weeks of build time
- **Postgres vs sticking with MongoDB** (§2) — my recommendation is Postgres; it's your call
- **Vercel vs VPS** (§7) — money versus your time
- **Refund policy** — needs to be decided before payments go live, it appears in the FAQ and the terms
- **Whether international payments launch in phase 4 or later** — Razorpay alone is simpler but leaves foreign students unable to buy

---

## 11. One-line summary

**Next.js full-stack on Vercel, Postgres on Neon, video on Bunny, auth with Auth.js, email via Resend** — one service, around $25/month to start, no DevOps overhead, and SEO working by default rather than as a retrofit.

---

*Prices verified October 2026 from each provider's pricing page. Verify before committing — they change.*
