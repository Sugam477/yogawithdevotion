# Product Requirements Document — YogaWithDevotion

**Status:** v1, live on Vercel in test mode (not launched)
**Last updated:** 2026-12-15
**Related:** [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md) · [API_DESIGN.md](API_DESIGN.md) · [ROADMAP.md](ROADMAP.md) · [../PROJECT_STATUS.md](../PROJECT_STATUS.md)

---

## 1. Summary

YogaWithDevotion is a website for one yoga and sound-healing teacher (the
"instructor" — her name, bio and photos are content the admin enters, never
code). It has to do two jobs:

1. **Bring students in.** Visitors mostly come from Instagram, on phones. The
   site explains the services and makes it easy to book or get in touch.
2. **Take money and deliver what was bought.** Video courses, PDF programs and
   paid 1:1 sessions, sold to students in India (Razorpay) and later abroad
   (Stripe).

The instructor runs everything from an admin panel. Prices, text, photos,
courses and the schedule all change without a developer.

## 2. Goals and non-goals

### Goals
- Sell video courses, bought once and kept for life.
- Sell paid 1:1 sessions (yoga, sound healing, consults): pay first, then pick a time.
- Show live classes, workshops and retreats, and send people to register.
- Rank on Google for the instructor's services (yoga, mat Pilates, sound healing, workshops).
- Let the instructor change all copy, prices and media herself.
- Fast and light on a phone using mobile data.

### Non-goals (for v1)
- Physical products store, shipping or inventory.
- Live streaming inside the site (live classes use Zoom or similar).
- Subscriptions, memberships, coupons.
- Community features (comments, forums).
- Mobile app, multiple languages.

## 3. Users and roles

| Role | Who | What they can do |
|---|---|---|
| **Visitor** | Anyone, not signed in | Read every public page, watch free preview lessons, contact the instructor, create an account |
| **Student** | Signed in | Everything a visitor can, plus buy, watch bought courses, track progress, book paid sessions, manage their account |
| **Admin** | The instructor | Everything, plus the admin panel at `/admin` |

The role is stored in the database and checked on every request.

## 4. Features

Status key: ✅ built and verified locally · 🟡 built, waiting on an outside
account or a live test · ⏸ built but switched off · ⬜ not built.
The full status list is in [../PROJECT_STATUS.md](../PROJECT_STATUS.md).

### 4.1 Public site (marketing)
| Feature | Status | Notes |
|---|---|---|
| Home page: hero video, services, about, approach, free practice, weekly timetable, upcoming events, testimonials, FAQ, contact | ✅ | Every section is a content block the admin edits |
| Service pages: `/yoga`, `/mat-pilates`, `/sound-healing`, `/workshops-and-retreats` | ✅ | Admin → Service pages; Service + FAQ structured data |
| About, Classes, Contact, Book pages | ✅ | |
| Course library and course detail | ✅ | Paginated. Curriculum shows preview and locked lessons |
| Blog (list + article) | ✅ | Admin writes posts; Article structured data |
| Legal pages: privacy, terms, refund policy | ✅ | Editable starter drafts; she must fill in the [brackets] |
| PDF programs | ⏸ | Switched off in `lib/features.ts` |
| Studio essentials (affiliate links) | ⏸ | Switched off in `lib/features.ts` |
| SEO: metadata, canonical URLs, sitemap, robots, share image | ✅ | |
| Light and dark theme | ✅ | |

### 4.2 Accounts
| Feature | Status | Notes |
|---|---|---|
| Create account, sign in, sign out (email + password) | ✅ | Rate-limited |
| Google sign-in | 🟡 | Needs `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` |
| Forgot / reset password | 🟡 | One-time 30-minute link. Needs Resend to really send |
| Account page: name, WhatsApp, change password | ✅ | Changing the password signs out other devices |

### 4.3 Buying (payments)
| Feature | Status | Notes |
|---|---|---|
| Razorpay checkout for courses and paid sessions (INR) | 🟡 | Tested with signed fake webhooks; needs one real test-mode payment |
| Access granted only by the verified payment webhook | ✅ | |
| Full refund removes access; refunded session cannot be booked | 🟡 | Same as above |
| Receipt email | 🟡 | Needs Resend |
| Order page that waits for the webhook | ✅ | |
| Stripe checkout (USD), currency switch | ⬜ | Planned |
| Coupons | ⬜ | Optional |

### 4.4 Paid 1:1 sessions
Flow: student pays on our site → the webhook creates a session credit → the
student picks a time in an embedded Cal.com calendar → Cal.com's webhook links
the booking to the credit. Bookings made without paying are cancelled
automatically.

| Feature | Status |
|---|---|
| Admin creates session types (title, length, price, linked Cal.com event) | ✅ |
| Pay → choose time → booking claimed | 🟡 needs a real Cal.com booking |
| Reschedule and cancel follow Cal.com | 🟡 |

### 4.5 Student area (`/my-practice`)
| Feature | Status | Notes |
|---|---|---|
| Dashboard: my courses, progress, continue where you left off, my sessions | ✅ | |
| Lesson player with playlist | 🟡 | Shows "video coming soon" until Bunny is set up |
| Mark lesson complete | ✅ | |
| Order and session pages | ✅ | |

### 4.6 Admin panel (`/admin`)
| Feature | Status |
|---|---|
| Overview: sales this month, upcoming sessions | ✅ |
| Courses and lessons: create, edit, reorder, publish, free preview, delete (blocked once bought) | ✅ |
| Prices in INR and USD with a compare-at price | ✅ |
| Image and video uploads (R2) | ✅ |
| Lesson video upload to Bunny | ⬜ (paste the Bunny video ID for now) |
| Home page content editors (10 sections) | ✅ |
| Service pages, legal pages, blog | ✅ |
| Schedule (dated events) and weekly timetable | ✅ |
| Paid session types | ✅ |
| Students list with search, detail page, CSV export | ✅ |
| Sales list | ✅ |

## 5. Key user journeys

1. **Instagram visitor → enquiry.** Opens the home page on a phone, reads a
   service, taps WhatsApp or "Book a session".
2. **Buy a course.** Course page → Buy → sign in or create an account →
   Razorpay → order page waits → "Start watching" → lesson player.
3. **Book a paid session.** Home page session card → "Pay and choose a time" →
   Razorpay → session page → pick a time in Cal.com → confirmation email from
   Cal.com.
4. **Instructor updates the site.** `/admin` → Content → edit hero text or
   photo → Save → the public page shows it immediately.

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Server-rendered pages; minimal JavaScript; images through `next/image`. Lighthouse target 90+ performance, 100 accessibility |
| Mobile | Designed for 390px first |
| Accessibility | Keyboard usable, labelled form fields, visible focus, AA contrast in both themes |
| Security | See [SYSTEM_DESIGN.md §6](SYSTEM_DESIGN.md#6-security). Paid video and files never reach someone who has not paid |
| Scale | Works at 10,000 students: every list paginated, every foreign key indexed, stateless servers |
| Money | Stored as whole paise and cents, never decimals |
| Content | Prices, copy and dates come from the database, never from code |

## 7. Success measures (after launch)
- Course sales and paid sessions per month (Admin → Sales).
- Organic Google visitors to service pages and blog.
- Share of visitors on phones who reach a "Book" or "Buy" button.

## 8. Open decisions
- Instructor's real content: photos, bio, credentials, testimonials, prices.
- Refund policy wording (legal pages have drafts).
- When international payments (Stripe) launch.
- Custom domain (currently `yogawithdevotion.vercel.app`).
- Whether PDF programs and studio essentials come back (switch in `lib/features.ts`).
