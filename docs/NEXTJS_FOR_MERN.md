# Next.js for a MERN Developer

You know React, Express and Mongo. Next.js keeps the React and replaces the rest.
This covers what actually changes, and the habits that will fight you.

---

## 1. The one idea that matters

**In MERN, all your React code runs in the browser.**
**In Next.js App Router, components run on the server by default.**

That single difference explains nearly everything else.

A Server Component runs once, on the server, and sends HTML. It can talk to the
database directly. It never ships to the browser — its code, its imports, its
secrets, none of it.

```tsx
// app/(marketing)/courses/page.tsx — a Server Component. No "use client".
import { db } from "@/lib/db";

export default async function CoursesPage() {
  const courses = await db.course.findMany();   // ← direct DB call, in a component
  return <CourseGrid courses={courses} />;
}
```

No `useEffect`. No `useState`. No loading flag. No API route. No `fetch`.
The data is there before the HTML is written.

Read that example twice — it is the thing that feels illegal at first.

---

## 2. What your MERN stack maps to

| MERN | Next.js |
|---|---|
| `express()` app | ✗ Gone. The framework is the server. |
| `app.get('/api/courses')` | A Server Component, or `app/api/courses/route.ts` |
| `app.post('/api/courses')` | A Server Action, or a `POST` route handler |
| `cors()` | ✗ Not needed. Same origin. |
| React Router | Folders inside `app/` |
| `useEffect` + `fetch` for page data | `await` in a Server Component |
| Redux / Context for server data | ✗ Mostly gone. The server is the source. |
| `dotenv` | Built in. `NEXT_PUBLIC_` = browser, everything else = server only |
| Mongoose models | Prisma schema + client |
| `nodemon` | `next dev` |

Roughly half your usual boilerplate disappears. That is not an exaggeration —
no API layer, no fetch layer, no loading state, no CORS, no client cache for
server data.

---

## 3. Server vs Client Components

**Server Component (default)** — can `await`, can read the DB, can use secrets.
Cannot use `useState`, `useEffect`, `onClick`, or any browser API.

**Client Component (`"use client"` at the top)** — the React you already know.
Can use hooks and events. Cannot `await` at the top level or touch the database.

### The rule

Keep components on the server. Add `"use client"` only at the **leaf** that needs
interactivity.

```tsx
// ✗ Wrong — "use client" at the top of the page sends the whole tree to the browser
"use client";
export default function CoursePage() {
  const [tab, setTab] = useState("about");
  return (
    <div>
      <ExpensiveCourseList />   {/* now a client component too, for no reason */}
      <Tabs value={tab} onChange={setTab} />
    </div>
  );
}
```

```tsx
// ✓ Right — page stays on the server, only the tabs ship to the browser
export default async function CoursePage() {
  const courses = await getPublishedCourses();
  return (
    <div>
      <CourseList courses={courses} />   {/* server */}
      <Tabs />                            {/* "use client" lives inside Tabs.tsx */}
    </div>
  );
}
```

### You can pass a Server Component into a Client Component

This surprises people. A client component can render server children through
`children`:

```tsx
// Accordion.tsx is "use client" — but its children stay on the server
<Accordion>
  <ServerRenderedFaqList />
</Accordion>
```

### Signs you need `"use client"`

`useState` · `useEffect` · `onClick`/`onChange` · `window`/`document` ·
`localStorage` · browser-only libraries · `useRouter` from `next/navigation`

Everything else: leave it on the server.

---

## 4. Routing is folders

```
app/
  page.tsx                          →  /
  courses/page.tsx                  →  /courses
  courses/[slug]/page.tsx           →  /courses/morning-mobility
  (marketing)/layout.tsx            →  shared layout, no URL segment
  api/webhooks/razorpay/route.ts    →  POST /api/webhooks/razorpay
```

| File | Purpose |
|---|---|
| `page.tsx` | The page |
| `layout.tsx` | Wrapper that persists across child navigations |
| `loading.tsx` | Shown automatically while the page loads |
| `error.tsx` | Catches thrown errors (must be `"use client"`) |
| `not-found.tsx` | 404 |
| `route.ts` | API endpoint |

**Route groups** — a folder in parentheses groups routes without adding a URL
segment. `app/(admin)/dashboard/page.tsx` is at `/dashboard`, not `/admin/dashboard`.
We use them to give the marketing, student and admin areas different layouts.

**Gotcha:** in current Next.js, `params` and `searchParams` are **Promises**.

```tsx
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;   // ← must await
}
```

---

## 5. Mutations: Server Actions

Your `app.post()` replacement. A function that runs on the server, called
directly from a component.

```tsx
// app/(admin)/courses/actions.ts
"use server";

export async function createCourse(formData: FormData) {
  await requireAdmin();
  const data = courseSchema.parse(Object.fromEntries(formData));
  await db.course.create({ data });
  revalidatePath("/courses");
}
```

```tsx
// Used directly in a form — no fetch, no API route, no handler
<form action={createCourse}>
  <input name="title" />
  <button type="submit">Create</button>
</form>
```

> **Security warning.** A Server Action compiles to a public HTTP endpoint.
> Anyone can call it with any payload. Authorise and validate **inside** the
> action. "It's only rendered on an admin page" is not protection.

---

## 6. Caching — where people get hurt

Next.js caches aggressively. In MERN nothing was cached, so this is the biggest
behavioural surprise: you change data, and the page still shows the old value.

Three ways a page can render:

| Mode | When it renders | Use for |
|---|---|---|
| **Static** | At build | Pages that rarely change |
| **ISR** | At build, then re-rendered on a timer or on demand | Course pages, landing page |
| **Dynamic** | Every request | Dashboard, player, anything per-user |

```tsx
export const revalidate = 3600;      // ISR: refresh at most hourly
export const dynamic = "force-dynamic";  // always fresh (per-user pages)
```

**The practical rule for this project:**

- Marketing and course pages → ISR
- After any admin edit → call `revalidatePath()` so the page updates immediately
- Student dashboard and player → `force-dynamic`

If a page shows stale data after an edit, you forgot the `revalidatePath`.

---

## 7. Habits to unlearn

| MERN habit | Do this instead |
|---|---|
| `useEffect` + `fetch` on mount | `await` in a Server Component |
| `const [loading, setLoading]` | `loading.tsx` |
| Build an API route for your own page | Call the DB directly in the component |
| Redux/Context for server data | Server Components; `useState` only for UI state |
| `<img src>` | `next/image` |
| `<a href>` for internal links | `next/link` |
| Google Fonts `<link>` in the head | `next/font` |
| `process.env.X` in a component | Server only; `NEXT_PUBLIC_X` if the browser needs it |
| `res.status(401).json(...)` | `redirect()` or `throw` |
| `axios` | `fetch` (built in and extended) |

---

## 8. Things that will bite you

**1. Hydration mismatch.** Server HTML must match the first client render.
`Date.now()`, `Math.random()` and `localStorage` during render all break it.
Theme toggles are the classic case — see `DESIGN_SYSTEM.md` §3 for the fix.

**2. `"use client"` is contagious downward.** Everything imported by a client
component becomes client code. Keep client boundaries at the leaves.

**3. Prisma in development.** Hot reload creates a new client each time until you
hit connection limits. Use the singleton:

```ts
// lib/db.ts
import { PrismaClient } from "@prisma/client";
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

**4. Secrets leaking.** Importing a file that reads a secret into a client
component can pull it into the bundle. Keep server-only code in files that are
never imported by client components, and add `import "server-only"` at the top
of those files to make the mistake a build error.

**5. Dates and timezones.** Server renders in UTC, browser renders in local time —
instant mismatch. Format dates in a client component, or store and render ISO
strings and convert on the client.

**6. `params` is a Promise.** See §4.

---

## 9. A week-one path

1. **Day 1** — `create-next-app`. Build two static pages and a layout. Add a
   `[slug]` route. Get comfortable with folders-as-routes.
2. **Day 2** — Prisma + Neon. Fetch and render real rows in a Server Component.
   Notice there is no API route.
3. **Day 3** — Add one Client Component (a theme toggle). Feel the boundary.
4. **Day 4** — A form with a Server Action. Add Zod validation.
5. **Day 5** — Auth.js: sign in, read the session server-side, guard a route.
6. **Day 6** — Caching: ISR on a page, edit the data, call `revalidatePath`.
7. **Day 7** — Deploy to Vercel. Fix whatever breaks in production.

After that week, Phase 1 of the roadmap is mostly familiar ground.

---

## 10. Worth reading

- **Server and Client Components** — the official guide, read it twice
- **Caching and revalidation** — the part that causes the most confusion
- **Data Security in Next.js** — on Server Actions and tainting
- **Prisma with Next.js** — the connection-handling notes

---

## 11. The short version

- Components run on the server unless you say otherwise
- Fetch data by `await`ing it in the component — no API route needed
- `"use client"` only at the leaves that need interactivity
- Mutations go through Server Actions, which are public endpoints — authorise inside them
- Caching is on by default; `revalidatePath` after writes
- Half your MERN boilerplate no longer exists
