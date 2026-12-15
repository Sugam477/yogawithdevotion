# Database Design — YogaWithDevotion

**Last updated:** 2026-12-15
**Source of truth:** [`prisma/schema.prisma`](../prisma/schema.prisma). If this document and the schema disagree, the schema wins. Update this file when you add a migration.

---

## 1. Basics

| | |
|---|---|
| Engine | PostgreSQL (Neon in production, Docker locally) |
| ORM | Prisma 7, client generated to `generated/prisma` (not committed) |
| Naming | Models PascalCase singular; tables and columns snake_case (`@@map` / `@map`) |
| IDs | `cuid()` strings |
| Money | Integers in the smallest unit: `*_in_paise` (INR), `*_in_cents` (USD). Never floats |
| Times | Stored in UTC (`timestamp`). Shown in the schedule time zone by `lib/events.ts` |
| Access | All reads and writes go through `lib/queries/*`. No Prisma calls in pages or components |

## 2. Entity relationship diagram

```mermaid
erDiagram
    users ||--o{ purchases : buys
    users ||--o{ checkout_orders : starts
    users ||--o{ lesson_progress : tracks
    users ||--o{ password_reset_tokens : requests
    users ||--o{ session_bookings : owns
    courses ||--o{ lessons : contains
    courses ||--o{ purchases : "sold as"
    courses ||--o{ checkout_orders : "ordered as"
    lessons ||--o{ lesson_progress : "progress on"
    pdf_programs ||--o{ purchases : "sold as"
    pdf_programs ||--o{ checkout_orders : "ordered as"
    session_types ||--o{ purchases : "sold as"
    session_types ||--o{ checkout_orders : "ordered as"
    session_types ||--o{ session_bookings : "booked as"
    purchases ||--o| session_bookings : "pays for"
    checkout_orders ||--o| session_bookings : "created from"
```

Standalone tables (no foreign keys): `events`, `blog_posts`, `content_blocks`, `rate_limit_buckets`.

## 3. Enums

| Enum | Values | Meaning |
|---|---|---|
| `Role` | STUDENT, ADMIN | Read from the DB on every request |
| `CourseStatus` | DRAFT, PUBLISHED | Only PUBLISHED shows publicly |
| `Currency` | INR, USD | |
| `PaymentProvider` | RAZORPAY, STRIPE | |
| `CheckoutOrderStatus` | CREATED, PAID | |
| `PurchaseStatus` | PENDING, COMPLETED, FAILED, REFUNDED | Only COMPLETED grants access |
| `SessionBookingStatus` | AWAITING_SCHEDULE, SCHEDULED, REFUNDED | See §5 |
| `EventKind` | WORKSHOP, RETREAT, LIVE_CLASS | |

## 4. Tables

### users
| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| email | text **unique** | |
| name | text? | |
| password_hash | text? | scrypt (`scrypt$N$r$p$salt$hash`). Null for Google-only accounts |
| role | Role | default STUDENT |
| password_changed_at | timestamp? | Sessions older than this are rejected |
| whatsapp | text? | |
| created_at, updated_at | timestamp | |

Indexes: `created_at` (admin list, newest first).

### courses
| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| slug | text **unique** | URL `/courses/<slug>` |
| title, description | text | |
| price_in_paise, price_in_cents | int | |
| compare_at_in_paise, compare_at_in_cents | int? | Crossed-out price |
| thumbnail_url, thumbnail_framing | text? | Framing = focal point for cropping |
| status | CourseStatus | default DRAFT |
| sort_order | int | admin-chosen order |

Indexes: `(status, sort_order)`.

### lessons
| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| course_id | FK → courses, **cascade** | |
| title, description | text / text? | |
| video_id | text? | Bunny video ID. **Never selected on public pages** |
| duration_seconds | int | |
| position | int | order in the course |
| is_preview | bool | free for everyone |

Indexes: `(course_id, position)`.

### checkout_orders
One attempt to pay. Price copied from the DB when the student clicks Buy.

| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| user_id | FK → users, restrict | |
| course_id / pdf_program_id / session_type_id | FK?, cascade | exactly one set |
| amount_in_smallest_unit | int | |
| currency, provider | enums | |
| provider_order_id | text **unique** | Razorpay `order_…`; webhook finds the order by it |
| status | CheckoutOrderStatus | CREATED → PAID once |

Indexes: `(user_id, created_at)`, each product FK.

### purchases
A financial record. Created **only** by the payment webhook.

| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| user_id | FK → users, **restrict** | |
| course_id / pdf_program_id / session_type_id | FK?, **restrict** | exactly one set (CHECK constraint in a migration) |
| amount_in_smallest_unit | int | |
| currency, provider | enums | |
| provider_payment_id | text **unique** | makes webhook retries idempotent |
| status | PurchaseStatus | |

Indexes: `(user_id, course_id, status)`, `(user_id, pdf_program_id, status)`, each product FK, `created_at`.
`restrict` means a course that someone bought cannot be deleted.

### session_types
A kind of paid 1:1 session, linked to a hidden Cal.com event.

| Column | Type | Notes |
|---|---|---|
| id, slug (**unique**), title, description | | |
| duration_minutes | int | |
| price_in_paise, price_in_cents | int | |
| cal_event_slug | text **unique** | maps a Cal.com webhook to one session type |
| is_published, sort_order | | |

Indexes: `(is_published, sort_order)`.

### session_bookings
One paid session. Created in the same transaction as its purchase.

| Column | Type | Notes |
|---|---|---|
| id | text PK | |
| user_id, session_type_id | FK, restrict | |
| purchase_id | FK **unique**, restrict | one payment = one session |
| checkout_order_id | FK **unique**, restrict | |
| status | SessionBookingStatus | |
| cal_booking_uid | text? **unique** | one Cal.com booking claims one session |
| starts_at | timestamp? | |

Indexes: `(user_id, status)`, `session_type_id`, `created_at`, `(status, starts_at)`.

### lesson_progress
| Column | Type | Notes |
|---|---|---|
| user_id, lesson_id | **composite PK**, both cascade | one row per student per lesson |
| seconds_watched | int | |
| completed_at | timestamp? | |

Indexes: `lesson_id`. Fastest-growing table.

### pdf_programs *(feature switched off)*
slug **unique**, title, description, prices, cover image + framing,
`file_storage_key` (private bucket, **never selected publicly**),
`file_size_in_bytes`, `is_published`, `sort_order`. Index `(is_published, sort_order)`.

### events
Workshops, retreats, live classes on the public schedule.
kind, title, description, `starts_at`, `ends_at`, `is_online`, location,
optional prices, `registration_url`, image + framing, `is_published`.
Indexes: `(is_published, ends_at)`, `starts_at`.

### blog_posts
slug **unique**, title, excerpt, body (light markdown: `##`, `-`, `**`, links),
cover image + framing + alt text, `is_published`, `published_at` (set once).
Index: `(is_published, published_at)`.

### content_blocks
| Column | Type | Notes |
|---|---|---|
| key | text PK | e.g. `home.hero` |
| value | jsonb | validated by the Zod schema for that key |

Keys (registry in `lib/content/blocks.ts`, defaults in `lib/content/defaults.ts`):
`home.hero`, `home.services`, `home.about`, `home.approach`, `home.free-practice`,
`home.timetable`, `home.workshops`, `home.testimonials`, `home.faq`,
`site.contact`, `shop.essentials`, `legal.privacy`, `legal.terms`,
`legal.refunds`, `service.yoga`, `service.mat-pilates`, `service.sound-healing`,
`service.workshops-and-retreats`. A missing row falls back to its default.

### password_reset_tokens
`user_id` (cascade), `token_hash` **unique** (SHA-256; the raw token is only in
the email), `expires_at` (30 min), `used_at`. Indexes: `user_id`, `expires_at`.

### rate_limit_buckets
`key` PK (SHA-256 of `action:identifier` — no email or IP stored in clear),
`window_started_at`, `hit_count`. Index: `window_started_at`. About 1% of calls
also delete expired rows, so no cron job is needed.

## 5. State machines

**Checkout → purchase**
```
CheckoutOrder CREATED ──(verified webhook, amount matches)──▶ PAID
                                   └─ creates Purchase COMPLETED (+ SessionBooking for sessions)
Purchase COMPLETED ──(full refund webhook)──▶ REFUNDED   (access ends)
```

**Paid session**
```
AWAITING_SCHEDULE ──(Cal.com booking claims it)──▶ SCHEDULED
SCHEDULED ──(Cal.com cancellation)──▶ AWAITING_SCHEDULE   (student picks again)
SCHEDULED ──(reschedule)──▶ SCHEDULED (new uid / time)
any ──(full refund)──▶ REFUNDED   (final; Cal.com booking cancelled)
```

## 6. Integrity rules

- Uniques instead of "check then insert": `provider_payment_id`,
  `provider_order_id`, `session_bookings.purchase_id`, `cal_booking_uid`, slugs.
- Payment fulfilment and refunds run in one transaction.
- Financial rows use `ON DELETE RESTRICT`; content rows (lessons, progress,
  unpaid orders) cascade.
- A CHECK constraint makes each purchase point at exactly one product.

## 7. Migrations

| Migration | What it added |
|---|---|
| 20261022065449_init | users, courses, lessons, purchases, lesson_progress, content_blocks |
| 20261023102031_add_events | events |
| 20261023110537_add_pdf_programs | pdf_programs |
| 20261023130759_add_rate_limit_buckets | rate_limit_buckets |
| 20261023131005_add_users_created_at_index | index |
| 20261023134300_add_password_reset_tokens | password_reset_tokens |
| 20261026094005_add_checkout_orders | checkout_orders |
| 20261026110210_add_purchases_created_at_index | index |
| 20261027074510_add_users_password_changed_at | users.password_changed_at |
| 20261028095609_add_paid_sessions | session_types, session_bookings |
| 20261029131305_add_session_bookings_status_starts_at_index | index |
| 20261030070428_add_image_framing | `*_framing` columns |
| 20261030125903_add_blog_posts | blog_posts |
| 20261215101429_session_booking_refunded | REFUNDED session status |

**How to change the schema:** edit `prisma/schema.prisma` → `npm run db:migrate`
(name it) → commit the new folder in `prisma/migrations/`. Vercel applies it on
deploy with `prisma migrate deploy`. Never edit a migration that is already
deployed.
