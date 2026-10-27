# Conventions — YogaWithDevotion

How code is written here. `CLAUDE.md` has the rules; this has the patterns.

---

## 0. Readable names

**Code is read far more often than it is written.** Optimise for the person
reading it at 11pm trying to find a bug — which is usually you.

### Use whole words

```ts
// ✗ What is any of this?
const d = await db.course.findMany();
const res = d.filter(c => c.s === "P");
function calc(a, b) { return a - (a * b / 100); }
const [x, setX] = useState(false);

// ✓ Reads like a sentence
const allCourses = await db.course.findMany();
const publishedCourses = allCourses.filter(course => course.status === "PUBLISHED");
function calculateDiscountedPrice(originalPaise: number, discountPercent: number) {
  return originalPaise - (originalPaise * discountPercent / 100);
}
const [isVideoPlaying, setIsVideoPlaying] = useState(false);
```

### Naming patterns

| Kind | Pattern | Good | Bad |
|---|---|---|---|
| Boolean | `is` / `has` / `can` / `should` | `isPreviewLesson`, `hasPurchased`, `canWatchLesson` | `preview`, `purchased`, `flag` |
| Array | plural noun | `lessons`, `purchasedCourses` | `lessonArr`, `data`, `list` |
| Function returning a value | `get` / `find` / `calculate` / `format` | `getCourseBySlug`, `formatInr` | `course`, `doIt`, `handle` |
| Function performing an action | verb first | `createPurchase`, `revokeAccess` | `purchase`, `access` |
| Event handler | `handle` + what | `handleLessonComplete` | `onClick2`, `cb` |
| Async that may fail | say what it returns | `fetchSignedVideoUrl` | `getVideo` |
| Count | `...Count` | `enrolledStudentCount` | `num`, `n`, `total` |
| Money | unit in the name | `priceInPaise`, `amountInCents` | `price`, `amount` |

### Short names allowed only here

- `i`, `j` in a plain index loop
- `id` when the type makes it obvious
- `db` (the Prisma client — a project-wide convention)
- The parameter in a one-line callback: `courses.map(course => course.id)` —
  but name it `course`, not `c`

Everywhere else, write the word out. `btn` is not meaningfully shorter than
`button`, and `usr` saves one character at the cost of a double-take.

### Functions do one thing, and say so

```ts
// ✗ The name hides half of what it does
async function getCourse(slug: string) {
  const course = await db.course.findUnique({ where: { slug } });
  await db.course.update({ where: { slug }, data: { views: { increment: 1 } } });
  return course;
}

// ✓ Two names, two jobs
async function getCourseBySlug(slug: string) { /* ... */ }
async function incrementCourseViewCount(slug: string) { /* ... */ }
```

If a function needs "and" to describe it, split it.

### Comments explain *why*, never *what*

```ts
// ✗ Restates the code
// loop through the lessons
for (const lesson of lessons) { ... }

// ✓ Explains a decision the code cannot
// Bunny signs against the path only, so the query string must be stripped
// before hashing or every URL fails validation.
const pathToSign = new URL(videoUrl).pathname;
```

### Magic numbers get names

```ts
// ✗
if (secondsWatched / lesson.durationS > 0.9) markComplete();

// ✓
const COMPLETION_THRESHOLD = 0.9;   // a lesson counts as finished at 90%
if (secondsWatched / lesson.durationS > COMPLETION_THRESHOLD) markComplete();
```

---

## 1. Data access

**All database access goes through `lib/queries/`.** Components never call Prisma
directly. One place to change when a query needs fixing, one place to audit when
something leaks.

```ts
// lib/queries/courses.ts
import { db } from "@/lib/db";

export async function getPublishedCourses() {
  return db.course.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getCourseBySlug(slug: string) {
  return db.course.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { position: "asc" },
        // Never select videoId here — entitlement is not known yet
        select: { id: true, title: true, durationS: true, isPreview: true, position: true },
      },
    },
  });
}
```

That `select` comment matters. A public page must not fetch the video ID at all —
you cannot leak what you never loaded.

---

### Editable page copy (content blocks)

Admin-editable copy lives in the `content_blocks` table, one JSON row per block.
To add a block:

1. Add a Zod schema in `lib/validations/content.ts`
2. Add a default in `lib/content/defaults.ts` — what shows until the admin first saves
3. Register it in `lib/content/blocks.ts`
4. Read it with `getContentBlock("key")` — cached with `"use cache"`, so pages stay static
5. Add an editor form in `components/admin/content/` and a page under `app/(admin)/admin/content/`

Saving goes through `saveContentBlockAction` (`lib/content-actions.ts`): admin
check → schema validation → upsert → `updateTag`, so the site updates at once.
In headlines, `*word*` renders in italics via `<EmphasisText>`.

---

## 2. Entitlements — the most important file in the repo

Every access decision lives in `lib/entitlements.ts`. Nowhere else.

```ts
// lib/entitlements.ts
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.email) return null;
  return db.user.findUnique({ where: { email: session.user.email } });
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("UNAUTHORIZED");
  return user;
}

export async function ownsCourse(userId: string, courseId: string) {
  const purchase = await db.purchase.findFirst({
    where: { userId, courseId, status: "COMPLETED" },
    select: { id: true },
  });
  return Boolean(purchase);
}

/** The single rule that gates every paid lesson. */
export async function canWatchLesson(lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, courseId: true, isPreview: true },
  });
  if (!lesson) return { allowed: false as const };

  if (lesson.isPreview) return { allowed: true as const, lesson };

  const user = await getCurrentUser();
  if (!user) return { allowed: false as const };
  if (user.role === "ADMIN") return { allowed: true as const, lesson };

  const owns = await ownsCourse(user.id, lesson.courseId);
  return owns ? { allowed: true as const, lesson } : { allowed: false as const };
}
```

Usage — the video URL is only created **after** the check passes:

```tsx
// app/(student)/my-practice/[course]/[lesson]/page.tsx
export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: lessonId } = await params;
  const result = await canWatchLesson(lessonId);

  if (!result.allowed) redirect(`/courses?locked=${lessonId}`);

  const videoUrl = await getSignedVideoUrl(result.lesson.id); // minutes-long TTL
  return <LessonPlayer url={videoUrl} />;
}
```

---

## 3. Server Actions

For mutations from forms. Always: validate → authorise → act → revalidate.

```ts
"use server";
import { z } from "zod";
import { requireAdmin } from "@/lib/entitlements";
import { revalidatePath } from "next/cache";

const schema = z.object({
  courseId: z.string().cuid(),
  priceInr: z.number().int().min(0),   // paise, integer
  priceUsd: z.number().int().min(0),   // cents, integer
});

export async function updateCoursePrice(input: unknown) {
  await requireAdmin();                       // authorise FIRST
  const data = schema.parse(input);           // then validate

  await db.course.update({
    where: { id: data.courseId },
    data: { priceInr: data.priceInr, priceUsd: data.priceUsd },
  });

  revalidatePath("/courses");
  revalidatePath(`/courses/${data.courseId}`);
  return { ok: true };
}
```

> A Server Action is a public HTTP endpoint. Anyone can call it with any payload.
> Authorise inside the action — never assume it was only reachable from an admin page.

---

## 4. Money

```ts
priceInr: 149900   // ₹1,499.00  — paise
priceUsd: 1900     // $19.00     — cents
```

Never floats. Never strings. Format only at the edge, for display:

```ts
// lib/format.ts
export const formatInr = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);

export const formatUsd = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
```

---

## 5. Payment webhooks

The webhook is what grants access. The browser redirect is only a nice screen.

```ts
// app/api/webhooks/razorpay/route.ts
export async function POST(req: Request) {
  const body = await req.text();                       // raw body for signature
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpaySignature(body, signature)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(body);
  if (event.event === "payment.captured") {
    await db.purchase.upsert({
      where: { providerPaymentId: event.payload.payment.entity.id },  // idempotent
      create: { /* ... */ status: "COMPLETED" },
      update: {},
    });
  }

  return new Response("ok");                            // always 200 once handled
}
```

Three rules:

1. **Verify the signature** before parsing anything as trusted
2. **Be idempotent** — providers retry; `upsert` on the provider's payment ID
3. **Return 200 quickly**, or the provider keeps retrying

---

## 6. Errors

```ts
// Expected failure → return it
return { ok: false, error: "That email is already registered." };

// Unexpected failure → throw, let error.tsx catch it
throw new Error("Bunny upload failed");
```

User-facing messages say what happened and what to do next. Never leak stack
traces, SQL, or provider responses to the browser.

Every route group gets an `error.tsx` and a `loading.tsx`.

---

## 7. Environment variables

```
DATABASE_URL=
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
BUNNY_LIBRARY_ID=
BUNNY_API_KEY=
BUNNY_TOKEN_KEY=
RESEND_API_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_CAL_USERNAME=
```

Only the two `NEXT_PUBLIC_` values may appear in client code. Validate the rest
at startup with Zod in `lib/env.ts` so a missing key fails the build, not a
customer's checkout.

Keep `.env.example` updated. Never commit `.env`.

---

## 8. Git

```
feat: add course detail page
fix: lesson progress not saving past 90%
style: match pricing card to design tokens
refactor: move entitlement checks into lib/entitlements
docs: update roadmap for phase 3
chore: bump prisma
```

Branches: `feat/course-detail`, `fix/lesson-progress`.
Never commit directly to `main`.

---

## 9. SEO

Public pages only — never on `(student)` or `(admin)`.

```tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course not found" };

  return {
    title: `${course.title} — YogaWithDevotion`,
    description: course.description.slice(0, 155),
    openGraph: {
      title: course.title,
      description: course.description.slice(0, 155),
      images: [course.thumbnailUrl],
      type: "website",
    },
    alternates: { canonical: `/courses/${course.slug}` },
  };
}
```

Also required before launch: `sitemap.ts`, `robots.ts`, and `Course` structured
data (JSON-LD) on course pages.

Put `noindex` on every `(student)` and `(admin)` route.

---

## 10. Performance

- `next/image` for every image, with explicit `width`/`height`
- `next/font` for both fonts — never a `<link>` to Google Fonts (it blocks render)
- Marketing pages static or ISR; only truly dynamic pages render per request
- `loading.tsx` on every route group so navigation feels instant
- Keep `"use client"` leaves small — a client boundary high in the tree ships the
  whole subtree to the browser

---

## 11. Choosing a library

Every dependency is a long-term liability: bundle size, security patches,
breaking changes, and the risk of abandonment. Add one only when it earns its
place.

### Before adding anything, ask

1. **Does Next.js, the browser or Node already do this?** Date formatting is
   `Intl.DateTimeFormat`, not a library. Fetching is `fetch`. Unique IDs are
   `crypto.randomUUID()`.
2. **Is it actively maintained?** A release in the last six months, open issues
   being answered, more than one maintainer.
3. **Is it widely used?** Popularity is not quality, but it does mean bugs get
   found by someone other than you.
4. **Does it ship TypeScript types?** No types, or stale `@types`, is a no.
5. **What does it cost the bundle?** Check on bundlephobia before it goes in a
   Client Component. Server-only dependencies are free to the browser.

### Approved for this project

| Need | Use | Why |
|---|---|---|
| Validation | **Zod** | The standard, typed, tiny |
| Forms | **React Hook Form** | Minimal re-renders |
| Database | **Prisma** | Typed, great migrations |
| Auth | **Auth.js v5** | Self-hosted, no vendor ceiling |
| Dates | **`Intl` first**, `date-fns` only if needed | Tree-shakeable; never Moment |
| Icons | **Lucide** | Tree-shakeable, consistent |
| Tables (admin) | **TanStack Table** | Headless, we style it |
| Theme | **none — inline script** | Next 16 documents it; no dependency needed |
| Email templates | **React Email** | Pairs with Resend |

### Do not add

- `next-themes` — the documented inline-script approach does the same job with
  no dependency (see `DESIGN_SYSTEM.md` §3)

- A UI kit that brings its own design language (MUI, Chakra, Ant) — it will
  fight the design system
- `moment` (huge, in maintenance mode), `lodash` as a whole (import the one
  function, or write it), `axios` (`fetch` is built in)
- A state library for server data — Server Components already solved that
- Anything whose last release is over a year old

---

## 12. Performance budgets

Measured on a mid-range Android over 4G — which is what most of your students
are actually on, not a laptop on office wifi.

| Metric | Target | Why it matters |
|---|---|---|
| LCP | **< 2.5s** | When the hero becomes visible |
| CLS | **< 0.1** | Nothing jumping as it loads |
| INP | **< 200ms** | Taps feel immediate |
| Client JS, marketing page | **< 150KB** gzipped | The whole point of Server Components |
| Lighthouse (public pages) | **90+ performance, 100 accessibility** | Checked before every launch |

### How to hit them

- Server Components by default; `"use client"` only at interactive leaves
- `next/image` with explicit `width`/`height` — prevents layout shift
- `next/font` — never a `<link>` to Google Fonts in the head
- Marketing pages static or ISR; dynamic rendering only for per-user pages
- The hero video is **not** in the critical path: poster image first, video
  loads after, `preload="none"` on mobile
- Run `@next/bundle-analyzer` before launch and after any new dependency

---

## 13. Scalability rules

None of this is premature. Each one is cheap now and expensive to retrofit.

### Database

- **Index every foreign key**, and every column used in a `where` or `orderBy`
- **Paginate every list that can grow** — courses, students, purchases, progress.
  Never `findMany()` with no `take`.
- **No N+1 queries.** Use `include`/`select` to fetch relations in one query.

```ts
// ✗ One query, then one more per course — 51 queries for 50 courses
const courses = await db.course.findMany();
for (const course of courses) {
  course.lessons = await db.lesson.findMany({ where: { courseId: course.id } });
}

// ✓ One query
const courses = await db.course.findMany({
  include: { lessons: { orderBy: { position: "asc" } } },
  take: 20,
});
```

- `select` only the columns you need — never `findMany()` dragging every column
  across the wire
- Use a transaction when two writes must both succeed (purchase + access grant)

### Application

- **Keep the server stateless.** No sessions in memory, no in-process cache that
  matters. The moment there are two instances, in-memory state is a bug.
- **Never stream files through the app.** Video goes browser → Bunny CDN. PDFs
  go via a signed R2 URL. The app server issues URLs; it does not move bytes.
- Long jobs (bulk email, video processing) belong in a webhook or a queue, not
  in a request handler.
- Rate-limit anything public and expensive: sign-up, password reset, contact form.

### Data growth to plan for

`lesson_progress` is the table that grows fastest — one row per student per
lesson. At 5,000 students and 200 lessons that is a million rows. Index it on
`(userId, lessonId)` from day one and it stays fast.

---

## 14. Components and files

### Where a component goes

| It is… | Put it in | Example |
|---|---|---|
| A design-system primitive, used anywhere | `components/ui/` | `Button`, `Card`, `Container` |
| An icon | import from `lucide-react` | `<Sun size={18} aria-hidden />` |
| Used by one area of the site | `components/marketing/`, `student/` or `admin/` | `CourseCard`, `LessonPlayer` |
| Used by exactly one route | a `_components/` folder next to that `page.tsx` | `app/(marketing)/courses/_components/CourseFilters.tsx` |
| Not a component (logic, constants, helpers) | `lib/` | `lib/theme.ts`, `lib/format.ts` |

Start a component next to the route that uses it. Move it up to `components/`
the moment a second route needs it — not before.

### File rules

- **One component per file.** The file is named after it: `CourseCard.tsx`
  exports `CourseCard`. Small private helpers used only by that component may
  stay in the same file.
- **Named exports, not default exports** — except where Next.js requires a
  default (`page.tsx`, `layout.tsx`, `error.tsx`, `loading.tsx`).
- **No barrel files** (`components/ui/index.ts`). Import from the file itself:
  `import { Button } from "@/components/ui/Button"`. Barrels make every import
  pull in the whole folder and blur the client/server boundary.
- **Always import with `@/`**, never `../../`.
- `lib/` files are kebab-case (`class-names.ts`); component files are PascalCase.

### Writing a reusable primitive

```tsx
import type { ComponentProps } from "react";
import { joinClassNames } from "@/lib/class-names";

export function Card({ className, ...divProps }: ComponentProps<"div">) {
  return (
    <div
      className={joinClassNames("rounded-xl border border-line bg-surface p-6", className)}
      {...divProps}
    />
  );
}
```

1. **Extend the native element's props** with `ComponentProps<"div">` so callers
   get `id`, `aria-*`, `onClick` etc. for free.
2. **Accept `className` and append it last**, so a caller can add spacing without
   forking the component.
3. **Variants are a typed union**, mapped to classes in a `Record` — never a
   free-form string. See `ButtonVariant` in `components/ui/Button.tsx`.
4. **Keep primitives as Server Components.** Only add `"use client"` to the
   leaf that actually needs state (`ThemeToggle`), never to a primitive that
   merely renders markup.
5. **Data in, markup out.** Components do not fetch, check entitlements, or
   format money themselves — the page does that and passes plain props down.

---

## 15. Media uploads

Photos and short marketing videos go to Cloudflare R2 — never course videos,
which belong on Bunny Stream.

1. The admin picks a file in `<MediaField>`
2. `createMediaUploadAction` checks admin, file type and size, and returns a
   presigned PUT URL (5-minute lifetime, type and length signed)
3. The browser uploads **directly to storage** — bytes never pass through the app
4. The field stores the public URL; saving the form stores it in the database

Media fields only accept uploaded URLs or `/public` paths: `next/image` serves
only hosts listed in `next.config.ts`, so a pasted link from another site would
break the page.

**Locally:** `npm run db:up && npm run storage:setup` starts SeaweedFS (an
S3-compatible R2 stand-in — MinIO no longer publishes images) and creates the
bucket. The local values in `.env.example` work as-is.

**Production R2:** create the bucket, enable public access (r2.dev or a custom
domain → `R2_PUBLIC_URL`), create an API token, and add this CORS rule:

```json
[{ "AllowedOrigins": ["https://your-domain"], "AllowedMethods": ["PUT", "GET"],
   "AllowedHeaders": ["content-type", "cache-control"], "MaxAgeSeconds": 3600 }]
```

### Private files (paid PDFs)

PDFs go to a **second bucket with public access off** (`R2_PRIVATE_BUCKET_NAME`).
`<PdfFileField>` uploads straight to it, and the database keeps only the storage
key — never a URL. Saving checks the file really exists in storage before
accepting it. A download goes through `/api/pdf-programs/[id]/download`, which
asks `canDownloadPdfProgram` in `lib/entitlements.ts` and only then redirects to
a five-minute signed link. Public queries never select `fileStorageKey`.

Locally, `docker/seaweedfs/s3.json` lets anonymous visitors read only the
`media` bucket. In production, simply never enable public access on the
private bucket; give it the same CORS rule (PUT only is enough).

Replaced or removed files are not deleted from the bucket yet; a cleanup job
can come later — storage at this scale costs almost nothing.

